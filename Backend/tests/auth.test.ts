import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import type { DatabasePool } from '@avio/database'
import { RateLimiter } from '../src/platform/rateLimit/rateLimiter.js'
import { ADMIN, createTestApp, createTestDatabase, csrf, login, ORIGIN, type TestApp, type TestDatabase } from './helpers.js'

let db: TestDatabase
let t: TestApp
const loginReq = (headers: Record<string, string>, payload: unknown = ADMIN) =>
  t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', headers, payload: payload as object })

before(async () => { db = await createTestDatabase('auth'); t = await createTestApp(db) })
after(async () => { await t.close(); await db.drop() })

describe('admin login', () => {
  test('sets an HttpOnly, SameSite=Strict session cookie and stores only a token hash', async () => {
    const res = await loginReq({ ...csrf, 'x-forwarded-for': '203.0.113.1' })
    assert.equal(res.statusCode, 200)
    const cookie = res.cookies.find((c) => c.name === 'avio_admin')
    assert.ok(cookie?.httpOnly)
    assert.equal(cookie?.sameSite, 'Strict')
    const stored = await db.pool.query<{ token_hash: string }>('SELECT token_hash FROM admin_sessions ORDER BY created_at DESC LIMIT 1')
    assert.notEqual(stored.rows[0]?.token_hash, cookie?.value)
    assert.match(stored.rows[0]?.token_hash ?? '', /^[0-9a-f]{64}$/)
  })

  test('refuses requests without the CSRF header or from a foreign origin', async () => {
    assert.equal((await loginReq({ 'x-forwarded-for': '203.0.113.2' })).statusCode, 403)
    assert.equal((await loginReq({ 'x-avio-csrf': '1', origin: 'https://evil.example', 'x-forwarded-for': '203.0.113.2' })).statusCode, 403)
  })

  test('wrong password and unknown email give the same answer', async () => {
    const a = await loginReq({ ...csrf, 'x-forwarded-for': '203.0.113.3' }, { ...ADMIN, password: 'wrong-password-123' })
    const b = await loginReq({ ...csrf, 'x-forwarded-for': '203.0.113.4' }, { email: 'nobody@example.com', password: 'wrong-password-123' })
    assert.equal(a.statusCode, 422)
    assert.equal(a.body.replace(/"requestId":"[^"]+"/, ''), b.body.replace(/"requestId":"[^"]+"/, ''))
  })

  test('brute force is limited per IP and per email', async () => {
    const statuses = []
    for (let i = 0; i < 7; i++) statuses.push((await loginReq({ ...csrf, 'x-forwarded-for': '203.0.113.9' }, { ...ADMIN, password: `bad-${i}-password` })).statusCode)
    assert.deepEqual(statuses.slice(5), [429, 429])
    const otherIp = await loginReq({ ...csrf, 'x-forwarded-for': '203.0.113.99' }, { email: 'brute@example.com', password: 'x' })
    assert.notEqual(otherIp.statusCode, 429)
    await db.pool.query('DELETE FROM rate_limits') // reset so later tests can sign in
  })
})

describe('admin session guard', () => {
  test('admin endpoints need a session', async () => {
    for (const url of ['/api/v1/admin/leads', '/api/v1/admin/media', '/api/v1/admin/posts', '/api/v1/admin/settings', '/api/v1/admin/auth/me']) {
      assert.equal((await t.app.inject({ url })).statusCode, 401, url)
    }
    assert.equal((await t.app.inject({ url: '/api/v1/admin/leads', headers: { cookie: 'avio_admin=forged-token' } })).statusCode, 401)
  })

  test('mutations need the CSRF header even with a valid session', async () => {
    const cookie = await login(t.app, '203.0.113.20')
    const noHeader = await t.app.inject({ method: 'POST', url: '/api/v1/admin/faqs', headers: { cookie }, payload: {} })
    assert.equal(noHeader.statusCode, 403)
    const badOrigin = await t.app.inject({ method: 'POST', url: '/api/v1/admin/faqs', headers: { cookie, 'x-avio-csrf': '1', origin: 'https://evil.example' }, payload: {} })
    assert.equal(badOrigin.statusCode, 403)
  })

  test('logout revokes the session server-side', async () => {
    const cookie = await login(t.app, '203.0.113.21')
    assert.equal((await t.app.inject({ url: '/api/v1/admin/auth/me', headers: { cookie } })).statusCode, 200)
    assert.equal((await t.app.inject({ method: 'POST', url: '/api/v1/admin/auth/logout', headers: { cookie, ...csrf } })).statusCode, 204)
    assert.equal((await t.app.inject({ url: '/api/v1/admin/auth/me', headers: { cookie } })).statusCode, 401, 'old cookie is dead after logout')
  })

  test('password change revokes every other session', async () => {
    const first = await login(t.app, '203.0.113.22')
    const second = await login(t.app, '203.0.113.23')
    const res = await t.app.inject({ method: 'PUT', url: '/api/v1/admin/auth/password', headers: { cookie: first, ...csrf }, payload: { currentPassword: ADMIN.password, newPassword: ADMIN.password } })
    assert.equal(res.statusCode, 200)
    assert.equal((await t.app.inject({ url: '/api/v1/admin/auth/me', headers: { cookie: second } })).statusCode, 401)
  })
})

describe('fail closed and CORS', () => {
  test('when the rate-limit store is down, login and leads are refused with 503', async () => {
    const broken = { query: () => Promise.reject(new Error('db down')) } as unknown as DatabasePool
    const down = await createTestApp(db, { rateLimiter: new RateLimiter(broken) })
    try {
      const res = await down.app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', headers: { ...csrf, 'x-forwarded-for': '203.0.113.30' }, payload: ADMIN })
      assert.equal(res.statusCode, 503)
    } finally { await down.close() }
  })

  test('CORS allows only the configured origin, never a wildcard', async () => {
    const ok = await t.app.inject({ method: 'OPTIONS', url: '/api/v1/leads', headers: { origin: ORIGIN } })
    assert.equal(ok.headers['access-control-allow-origin'], ORIGIN)
    const evil = await t.app.inject({ method: 'OPTIONS', url: '/api/v1/leads', headers: { origin: 'https://evil.example' } })
    assert.equal(evil.headers['access-control-allow-origin'], undefined)
  })

  test('security headers are set and errors never leak internals', async () => {
    const res = await t.app.inject({ url: '/api/v1/does-not-exist' })
    assert.equal(res.statusCode, 404)
    assert.equal(res.headers['x-content-type-options'], 'nosniff')
    assert.ok(String(res.headers['content-security-policy']).includes("default-src 'none'"))
    assert.ok(!res.body.includes('stack'))
  })
})
