import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { createTestApp, createTestDatabase, key, leadBody, type TestApp, type TestDatabase } from './helpers.js'

/** Latency budgets from the backend rules, measured in-process with 20 concurrent clients (no network). */
const READ_P95_MS = 300
const WRITE_P95_MS = 500
let db: TestDatabase
let t: TestApp

const p95 = (samples: number[]) => [...samples].sort((a, b) => a - b)[Math.ceil(samples.length * 0.95) - 1] ?? Infinity

async function measure(total: number, concurrency: number, run: (i: number) => Promise<number>): Promise<number[]> {
  const samples: number[] = []
  let next = 0
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (next < total) {
      const i = next++
      const start = performance.now()
      const status = await run(i)
      samples.push(performance.now() - start)
      assert.ok(status < 300, `request ${i} failed with ${status}`)
    }
  }))
  return samples
}

before(async () => { db = await createTestDatabase('budgets'); t = await createTestApp(db) })
after(async () => { await t.close(); await db.drop() })

describe('latency budgets', () => {
  for (const url of ['/api/v1/site', '/api/v1/posts', '/api/v1/services/points-redemption', '/api/v1/posts/cash-vs-points-explained']) {
    test(`GET ${url} p95 ≤ ${READ_P95_MS}ms`, async () => {
      const samples = await measure(200, 20, async () => (await t.app.inject({ url })).statusCode)
      const value = p95(samples)
      console.log(`  GET ${url}: p95 ${value.toFixed(1)}ms`)
      assert.ok(value <= READ_P95_MS, `p95 ${value.toFixed(1)}ms`)
    })
  }

  test(`POST /api/v1/leads p95 ≤ ${WRITE_P95_MS}ms`, async () => {
    const samples = await measure(200, 20, async (i) => {
      const phone = `416 55${String(1000000 + i).slice(-5, -4)} ${String(1000 + i).slice(-4)}`
      const res = await t.app.inject({ method: 'POST', url: '/api/v1/leads', headers: { 'idempotency-key': key(), 'x-forwarded-for': `10.1.${Math.floor(i / 250)}.${i % 250}` }, payload: leadBody({ phone }) })
      return res.statusCode
    })
    const value = p95(samples)
    console.log(`  POST /api/v1/leads: p95 ${value.toFixed(1)}ms`)
    assert.ok(value <= WRITE_P95_MS, `p95 ${value.toFixed(1)}ms`)
  })
})
