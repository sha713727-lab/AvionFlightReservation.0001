import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { createTestApp, createTestDatabase, json, key, leadBody, type TestApp, type TestDatabase } from './helpers.js'

type Receipt = { data: { reference: string; duplicate: boolean } }
let db: TestDatabase
let apps: TestApp[] = []

const post = (app: TestApp, idemKey: string | undefined, body: unknown, ip = '198.51.100.7') =>
  app.app.inject({ method: 'POST', url: '/api/v1/leads', headers: { ...(idemKey ? { 'idempotency-key': idemKey } : {}), 'x-forwarded-for': ip }, payload: body as object })
const count = async (where = 'TRUE', params: unknown[] = []) => Number((await db.pool.query<{ n: string }>(`SELECT count(*) AS n FROM leads WHERE ${where}`, params)).rows[0]?.n)

before(async () => {
  db = await createTestDatabase('leads')
  apps = await Promise.all([1, 2, 3, 4].map(() => createTestApp(db)))
})
after(async () => {
  await Promise.all(apps.map((a) => a.close()))
  await db.drop()
})

describe('lead submission', () => {
  test('creates one lead with normalised phone and attribution', async () => {
    const res = await post(apps[0] as TestApp, key(), leadBody({ phone: '416 555 0101' }))
    assert.equal(res.statusCode, 201)
    assert.equal(res.headers['cache-control'], 'no-store')
    const row = (await db.pool.query('SELECT phone, utm_campaign, gclid, ip_hash FROM leads WHERE phone = $1', ['+14165550101'])).rows[0] as Record<string, string>
    assert.equal(row.utm_campaign, 'points-help')
    assert.equal(row.gclid, 'test-gclid')
    assert.match(row.ip_hash ?? '', /^[0-9a-f]{32}$/, 'raw IP is never stored')
  })

  test('100 concurrent submissions with the same key across 4 instances create exactly one lead', async () => {
    const idem = key()
    const body = leadBody({ phone: '416 555 0102' })
    const responses = await Promise.all(Array.from({ length: 100 }, (_, i) => post(apps[i % 4] as TestApp, idem, body, `198.51.100.${(i % 200) + 1}`)))
    const statuses = new Set(responses.map((r) => r.statusCode))
    assert.ok([...statuses].every((s) => s === 200 || s === 201), `unexpected statuses ${[...statuses].join(',')}`)
    assert.equal(responses.filter((r) => r.statusCode === 201).length, 1, 'exactly one creation')
    const refs = new Set(responses.map((r) => json<Receipt>(r.body).data.reference))
    assert.equal(refs.size, 1, 'every response carries the same reference')
    assert.equal(await count('idempotency_key = $1', [idem]), 1)
  })

  test('100 concurrent same-key submissions from one client: one lead, retries are not rate limited', async () => {
    const idem = key()
    const body = leadBody({ phone: '416 555 0103' })
    const first = await post(apps[0] as TestApp, idem, body, '192.0.2.50')
    assert.equal(first.statusCode, 201)
    const retries = await Promise.all(Array.from({ length: 100 }, (_, i) => post(apps[i % 4] as TestApp, idem, body, '192.0.2.50')))
    assert.ok(retries.every((r) => r.statusCode === 200), 'committed key replays with 200, never 429')
    assert.equal(await count('phone = $1', ['+14165550103']), 1)
  })

  test('same key with different details is a 409 conflict and changes nothing', async () => {
    const idem = key()
    assert.equal((await post(apps[0] as TestApp, idem, leadBody({ phone: '416 555 0104' }))).statusCode, 201)
    const res = await post(apps[1] as TestApp, idem, leadBody({ phone: '416 555 0104', name: 'Someone Else' }))
    assert.equal(res.statusCode, 409)
    assert.equal(json<{ code: string }>(res.body).code, 'idempotencyConflict')
    assert.equal(await count('phone = $1', ['+14165550104']), 1)
  })

  test('a new key for the same phone and need within 15 minutes is the same request (two tabs)', async () => {
    const body = leadBody({ phone: '416 555 0105' })
    const [a, b] = await Promise.all([post(apps[0] as TestApp, key(), body, '192.0.2.61'), post(apps[2] as TestApp, key(), body, '192.0.2.62')])
    assert.deepEqual([a?.statusCode, b?.statusCode].sort(), [200, 201])
    assert.equal(json<Receipt>(a?.body ?? '').data.reference, json<Receipt>(b?.body ?? '').data.reference)
    assert.equal(await count('phone = $1', ['+14165550105']), 1)
  })

  test('a different need from the same phone is a separate lead', async () => {
    await post(apps[0] as TestApp, key(), leadBody({ phone: '416 555 0106', need: 'flight' }), '192.0.2.70')
    await post(apps[0] as TestApp, key(), leadBody({ phone: '416 555 0106', need: 'hotel' }), '192.0.2.70')
    assert.equal(await count('phone = $1', ['+14165550106']), 2)
  })
})

describe('lead validation and abuse limits', () => {
  test('missing or malformed Idempotency-Key is rejected before any work', async () => {
    assert.equal((await post(apps[0] as TestApp, undefined, leadBody())).statusCode, 422)
    assert.equal((await post(apps[0] as TestApp, 'short', leadBody())).statusCode, 422)
  })

  test('validation errors name the field and nothing is stored', async () => {
    const before = await count()
    const cases = [leadBody({ phone: '12' }), leadBody({ consent: false }), leadBody({ name: 'A' }), leadBody({ need: 'DROP TABLE' }), leadBody({ extra: 'x' })]
    for (const body of cases) {
      const res = await post(apps[0] as TestApp, key(), body, '192.0.2.80')
      assert.equal(res.statusCode, 422, JSON.stringify(body))
      assert.equal(res.headers['content-type'], 'application/problem+json; charset=utf-8')
    }
    const named = json<{ errors: { field: string }[] }>((await post(apps[0] as TestApp, key(), leadBody({ phone: '12' }), '192.0.2.81')).body)
    assert.equal(named.errors[0]?.field, 'phone')
    assert.equal(await count(), before)
  })

  test('honeypot field blocks bots', async () => {
    const res = await post(apps[0] as TestApp, key(), leadBody({ phone: '416 555 0107', website: 'spam' }), '192.0.2.90')
    assert.equal(res.statusCode, 422)
    assert.equal(await count('phone = $1', ['+14165550107']), 0)
  })

  test('more than 5 new requests per IP in 10 minutes get 429 with Retry-After, shared across instances', async () => {
    const results = []
    for (let i = 0; i < 7; i++) results.push(await post(apps[i % 4] as TestApp, key(), leadBody({ phone: `416 555 02${10 + i}` }), '192.0.2.200'))
    assert.deepEqual(results.map((r) => r.statusCode), [201, 201, 201, 201, 201, 429, 429])
    assert.ok(Number(results[5]?.headers['retry-after']) > 0)
  })

  test('oversized bodies are refused with 413', async () => {
    const res = await post(apps[0] as TestApp, key(), leadBody({ message: 'x'.repeat(20_000) }))
    assert.equal(res.statusCode, 413)
  })
})
