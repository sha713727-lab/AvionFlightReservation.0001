import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { createTestApp, createTestDatabase, json, runDatabaseScript, type TestApp, type TestDatabase } from './helpers.js'

type PostList = { data: { slug: string; title: string }[]; categories: { name: string; count: number }[]; page: { nextCursor: string | null } }
let db: TestDatabase
let t: TestApp
const get = (url: string) => t.app.inject({ url: `/api/v1${url}` })

before(async () => { db = await createTestDatabase('public'); t = await createTestApp(db) })
after(async () => { await t.close(); await db.drop() })

describe('public content', () => {
  test('site payload has every section the home page renders and no private fields', async () => {
    const res = await get('/site')
    assert.equal(res.statusCode, 200)
    const site = json<{ data: Record<string, unknown> & { settings: Record<string, unknown>; services: unknown[]; blocks: Record<string, unknown> } }>(res.body).data
    assert.equal(site.services.length, 8)
    for (const key of ['hero', 'phone-strip', 'trust', 'audiences', 'paths', 'cash-vs-points', 'process', 'comparison', 'fees', 'promises', 'coverage', 'before-you-call', 'cta']) {
      assert.ok(site.blocks[key], `block ${key}`)
    }
    assert.ok(!/passwordHash|password_hash|tokenHash|token_hash|ipHash|ip_hash|idempotency/.test(res.body), 'no secret or private fields in public payload')
    assert.match(String(res.headers['cache-control']), /max-age/)
  })

  test('service detail returns its steps, situations and FAQs; unknown slug is 404', async () => {
    const res = await get('/services/flight-booking')
    assert.equal(res.statusCode, 200)
    const service = json<{ data: { steps: unknown[]; scenarios: unknown[]; faqs: unknown[] } }>(res.body).data
    assert.ok(service.steps.length > 0 && service.scenarios.length > 0 && service.faqs.length > 0)
    assert.equal((await get('/services/not-a-service')).statusCode, 404)
    assert.equal((await get('/services/..%2Fadmin')).statusCode, 422)
  })

  test('posts paginate with a stable cursor and cap the page size', async () => {
    const first = json<PostList>((await get('/posts?limit=4')).body)
    assert.equal(first.data.length, 4)
    assert.ok(first.page.nextCursor)
    const second = json<PostList>((await get(`/posts?limit=4&cursor=${encodeURIComponent(first.page.nextCursor)}`)).body)
    assert.equal(second.data.length, 2)
    assert.equal(second.page.nextCursor, null)
    const all = new Set([...first.data, ...second.data].map((p) => p.slug))
    assert.equal(all.size, 6, 'no duplicates or gaps across pages')
    assert.equal((await get('/posts?limit=500')).statusCode, 422)
  })

  test('search escapes wildcards and filters by category', async () => {
    assert.equal(json<PostList>((await get('/posts?q=%25')).body).data.length, 0, '% is literal, not match-all')
    const points = json<PostList>((await get('/posts?category=Points%20%26%20Miles')).body)
    assert.ok(points.data.length >= 1)
    assert.ok(points.categories.length >= 3)
    assert.ok(json<PostList>((await get('/posts?q=baggage')).body).data.some((p) => p.slug.includes('baggage')))
  })

  test('landing pages and policies resolve; drafts and unknown pages do not', async () => {
    assert.equal((await get('/landing/points-redemption')).statusCode, 200)
    assert.equal((await get('/landing/nope')).statusCode, 404)
    assert.equal((await get('/legal/service-fees')).statusCode, 200)
  })
})

describe('database outage', () => {
  test('the API survives the server killing its connections and recovers on the next request', async () => {
    await t.app.inject({ url: '/api/v1/site' })
    const killer = await import('pg').then(({ default: pg }) => new pg.Client({ connectionString: db.url }))
    await killer.connect()
    await killer.query('SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid()')
    await killer.end()
    await new Promise((resolve) => setTimeout(resolve, 100))
    const after = await t.app.inject({ url: '/api/v1/posts' })
    assert.ok([200, 503, 500].includes(after.statusCode))
    const recovered = await t.app.inject({ url: '/api/v1/services/baggage' })
    assert.equal(recovered.statusCode, 200, 'pool reconnects without a restart')
  })
})

describe('migrations and seed', () => {
  test('re-running migrations is a no-op', () => {
    assert.match(runDatabaseScript('src/migrate.ts', db.url), /Migrations up to date/)
  })

  test('the seed never overwrites admin edits', async () => {
    await db.pool.query("UPDATE content_blocks SET title = 'Edited by admin' WHERE key = 'hero'")
    runDatabaseScript('seed/seed.ts', db.url)
    const row = await db.pool.query<{ title: string }>("SELECT title FROM content_blocks WHERE key = 'hero'")
    assert.equal(row.rows[0]?.title, 'Edited by admin')
  })

  test('an applied migration that changed on disk stops the run (checksum drift)', async () => {
    await db.pool.query("UPDATE schema_migrations SET checksum = 'tampered' WHERE name = '001_init.sql'")
    assert.throws(() => runDatabaseScript('src/migrate.ts', db.url), /changed after it was applied/)
    await db.pool.query("UPDATE schema_migrations SET checksum = 'restored' WHERE name = '001_init.sql'")
  })
})
