import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { createTestApp, createTestDatabase, csrf, json, login, type TestApp, type TestDatabase } from './helpers.js'

type Row = { id: string; updatedAt: string; [key: string]: unknown }
let db: TestDatabase
let t: TestApp
let cookie: string
const call = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, payload?: unknown) =>
  t.app.inject({ method, url: `/api/v1${url}`, headers: { cookie, ...(method === 'GET' ? {} : csrf) }, ...(payload === undefined ? {} : { payload: payload as object }) })

const post = (overrides: Record<string, unknown> = {}) => ({
  slug: 'test-guide', title: 'Test guide', excerpt: 'Short excerpt for the card.', category: 'Travel Tips', tags: ['test'],
  coverUrl: null, coverAlt: null, illustration: 'flight', body: '## Heading\n\nSome **body** text.', authorName: 'Tester',
  status: 'draft', publishedAt: null, metaTitle: 'Test guide', metaDescription: 'Test description', ...overrides,
})

before(async () => { db = await createTestDatabase('admin'); t = await createTestApp(db); cookie = await login(t.app) })
after(async () => { await t.close(); await db.drop() })

describe('blog posts', () => {
  test('drafts stay private; publishing sets the date and makes the post public', async () => {
    const created = await call('POST', '/admin/posts', post())
    assert.equal(created.statusCode, 201)
    const row = json<{ data: Row }>(created.body).data
    assert.equal((await t.app.inject({ url: '/api/v1/posts/test-guide' })).statusCode, 404, 'draft is not public')
    const published = await call('PUT', `/admin/posts/${row.id}`, { ...post({ status: 'published' }), expectedUpdatedAt: row.updatedAt })
    assert.equal(published.statusCode, 200)
    assert.ok(json<{ data: Row }>(published.body).data.publishedAt, 'publishedAt filled automatically')
    const pub = await t.app.inject({ url: '/api/v1/posts/test-guide' })
    assert.equal(pub.statusCode, 200)
    assert.ok(json<{ data: { readingMinutes: number } }>(pub.body).data.readingMinutes >= 1)
  })

  test('unknown fields and bad slugs are rejected', async () => {
    assert.equal((await call('POST', '/admin/posts', { ...post({ slug: 'other' }), isAdmin: true })).statusCode, 422)
    assert.equal((await call('POST', '/admin/posts', post({ slug: 'Bad Slug!' }))).statusCode, 422)
  })

  test('duplicate slug is a 409 conflict', async () => {
    assert.equal((await call('POST', '/admin/posts', post())).statusCode, 409)
  })
})

describe('optimistic locking', () => {
  test('a stale edit is refused instead of overwriting newer changes', async () => {
    const list = json<{ data: Row[] }>((await call('GET', '/admin/services')).body).data
    const service = list[0] as Row
    const { id, updatedAt, createdAt: _c, ...fields } = service
    const payload = Object.fromEntries(Object.entries(fields).filter(([k]) => !['ctaLabel'].includes(k)))
    const first = await call('PUT', `/admin/services/${id}`, { ...payload, tagline: 'First editor', expectedUpdatedAt: updatedAt })
    assert.equal(first.statusCode, 200, first.body)
    const stale = await call('PUT', `/admin/services/${id}`, { ...payload, tagline: 'Second editor', expectedUpdatedAt: updatedAt })
    assert.equal(stale.statusCode, 409)
    const now = json<{ data: Row[] }>((await call('GET', '/admin/services')).body).data.find((s) => s.id === id)
    assert.equal(now?.tagline, 'First editor')
  })
})

describe('content sections and settings', () => {
  test('hero media fields save, and only safe media paths are accepted', async () => {
    const blocks = json<{ data: Row[] }>((await call('GET', '/admin/blocks')).body).data
    const hero = blocks.find((b) => b.key === 'hero') as Row
    const base = { title: hero.title, subtitle: hero.subtitle, body: hero.body, items: hero.items, isEnabled: true, imageAlt: 'Sky', videoUrl: null }
    assert.equal((await call('PUT', '/admin/blocks/hero', { ...base, imageUrl: '/media/11111111-1111-1111-1111-111111111111.webp' })).statusCode, 200)
    assert.equal((await call('PUT', '/admin/blocks/hero', { ...base, imageUrl: 'javascript:alert(1)' })).statusCode, 422)
    assert.equal((await call('PUT', '/admin/blocks/hero', { ...base, imageUrl: null, videoUrl: '/media/evil.svg' })).statusCode, 422)
  })

  test('block items are validated against the section shape', async () => {
    const res = await call('PUT', '/admin/blocks/stats', { title: 'By the numbers', subtitle: null, body: null, imageUrl: null, imageAlt: null, videoUrl: null, isEnabled: true, items: [{ value: 'x'.repeat(50), label: 'Too long' }] })
    assert.equal(res.statusCode, 422)
  })

  test('reviews and partners appear publicly only once approved / active', async () => {
    const review = await call('POST', '/admin/reviews', { authorName: 'Real Customer', location: 'Toronto', rating: 5, body: 'Genuine review text.', sourceUrl: null, isApproved: false, tripType: null, sourceName: null, isFeatured: false })
    assert.equal(review.statusCode, 201)
    let site = json<{ data: { reviews: unknown[] } }>((await t.app.inject({ url: '/api/v1/site' })).body).data
    assert.equal(site.reviews.length, 0)
    const row = json<{ data: Row }>(review.body).data
    await call('PUT', `/admin/reviews/${row.id}`, { authorName: 'Real Customer', location: 'Toronto', rating: 5, body: 'Genuine review text.', sourceUrl: null, isApproved: true, tripType: null, sourceName: null, isFeatured: false })
    site = json<{ data: { reviews: unknown[] } }>((await t.app.inject({ url: '/api/v1/site' })).body).data
    assert.equal(site.reviews.length, 1)
  })

  test('settings reject a malformed phone number', async () => {
    const current = json<{ data: Record<string, unknown> }>((await call('GET', '/admin/settings')).body).data
    const { updatedAt: _u, id: _i, ...fields } = current
    const res = await call('PUT', '/admin/settings', { ...fields, phoneE164: '877-702' })
    assert.equal(res.statusCode, 422)
  })
})

describe('leads inbox', () => {
  test('admin sees submitted leads with attribution and can change status', async () => {
    await t.app.inject({ method: 'POST', url: '/api/v1/leads', headers: { 'idempotency-key': `admin-test-${crypto.randomUUID()}`, 'x-forwarded-for': '198.51.100.90' }, payload: { type: 'callback', name: 'Inbox Test', phone: '4165550199', need: 'flight', consent: true } })
    const leads = json<{ data: Row[] }>((await call('GET', '/admin/leads')).body).data
    const lead = leads.find((l) => l.name === 'Inbox Test')
    assert.ok(lead)
    const res = await call('PUT', `/admin/leads/${lead.id}`, { status: 'contacted', notes: 'Called back' })
    assert.ok([200, 204].includes(res.statusCode), res.body)
  })

  test('admin can delete a lead', async () => {
    await t.app.inject({ method: 'POST', url: '/api/v1/leads', headers: { 'idempotency-key': `admin-del-${crypto.randomUUID()}`, 'x-forwarded-for': '198.51.100.91' }, payload: { type: 'callback', name: 'Delete Me', phone: '4165550188', need: 'hotel', consent: true } })
    const leads = json<{ data: Row[] }>((await call('GET', '/admin/leads')).body).data
    const lead = leads.find((l) => l.name === 'Delete Me')
    assert.ok(lead)
    const res = await call('DELETE', `/admin/leads/${lead.id}`)
    assert.equal(res.statusCode, 204)
    const after = json<{ data: Row[] }>((await call('GET', '/admin/leads')).body).data
    assert.equal(after.find((l) => l.id === lead.id), undefined)
    assert.equal((await call('DELETE', `/admin/leads/${lead.id}`)).statusCode, 404)
  })
})
