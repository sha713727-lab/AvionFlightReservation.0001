import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createPool, type DatabasePool } from '@avio/database'
import type { FastifyInstance } from 'fastify'
import pg from 'pg'
import { buildApp } from '../src/app/buildApp.js'
import { SessionStore } from '../src/platform/auth/sessions.js'
import { type AppConfig, loadConfig } from '../src/platform/config.js'
import { RateLimiter } from '../src/platform/rateLimit/rateLimiter.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const DATABASE_DIR = path.resolve(HERE, '../../Database')
export const ORIGIN = 'http://localhost:3100'
export const ADMIN = { email: 'tests@example.com', password: 'TestSuite!2026pass' }

/** Server URL for creating throwaway databases: TEST_DATABASE_URL, else Backend/.env DATABASE_URL. */
function serverUrl(): string {
  if (process.env.TEST_DATABASE_URL) return process.env.TEST_DATABASE_URL
  const envFile = path.resolve(HERE, '../.env')
  const line = existsSync(envFile) ? readFileSync(envFile, 'utf8').split('\n').find((l) => l.startsWith('DATABASE_URL=')) : undefined
  if (!line) throw new Error('Set TEST_DATABASE_URL (a role allowed to CREATE DATABASE) to run the backend tests.')
  return line.slice('DATABASE_URL='.length).trim()
}

export const runDatabaseScript = (script: 'src/migrate.ts' | 'seed/seed.ts', url: string) =>
  execFileSync(process.execPath, ['--import', 'tsx', script], {
    cwd: DATABASE_DIR,
    env: { ...process.env, DATABASE_URL: url, SEED_ADMIN_EMAIL: ADMIN.email, SEED_ADMIN_PASSWORD: ADMIN.password },
    stdio: 'pipe',
  }).toString()

export type TestDatabase = { url: string; pool: DatabasePool; drop: () => Promise<void> }

/** Fresh database per test file, built with the real migrations and seed. */
export async function createTestDatabase(label: string): Promise<TestDatabase> {
  const base = new URL(serverUrl())
  const name = `avio_test_${label}_${process.pid}`
  const admin = new pg.Client({ connectionString: base.toString() })
  await admin.connect()
  await admin.query(`DROP DATABASE IF EXISTS ${name}`)
  await admin.query(`CREATE DATABASE ${name}`)
  await admin.end()
  const url = new URL(base.toString())
  url.pathname = `/${name}`
  runDatabaseScript('src/migrate.ts', url.toString())
  runDatabaseScript('seed/seed.ts', url.toString())
  const pool = createPool({ connectionString: url.toString(), max: 20, onIdleError: () => undefined })
  return {
    url: url.toString(),
    pool,
    drop: async () => {
      await pool.end()
      const client = new pg.Client({ connectionString: base.toString() })
      await client.connect()
      await client.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`)
      await client.end()
    },
  }
}

export type TestApp = { app: FastifyInstance; config: AppConfig; mediaDir: string; close: () => Promise<void> }

/** A full API instance on the shared test database (several can run at once, like several servers). */
export async function createTestApp(db: TestDatabase, overrides: { rateLimiter?: RateLimiter } = {}): Promise<TestApp> {
  const mediaDir = mkdtempSync(path.join(tmpdir(), 'avio-media-'))
  const config = loadConfig({
    NODE_ENV: 'test', HOST: '127.0.0.1', PORT: '4999', LOG_LEVEL: 'silent', DATABASE_URL: db.url, DB_POOL_MAX: '10',
    CORS_ORIGINS: ORIGIN, TRUST_PROXY_HOPS: '1', IP_HASH_SECRET: 'test-secret-test-secret-test-secret-1234',
    ADMIN_SESSION_HOURS: '8', MEDIA_DIR: mediaDir, MEDIA_MAX_IMAGE_MB: '2', MEDIA_MAX_VIDEO_MB: '3',
  })
  const app = await buildApp({ config, pool: db.pool, rateLimiter: overrides.rateLimiter ?? new RateLimiter(db.pool), sessions: new SessionStore(db.pool, 8) })
  await app.ready()
  return { app, config, mediaDir, close: async () => { await app.close(); rmSync(mediaDir, { recursive: true, force: true }) } }
}

export const csrf = { 'x-avio-csrf': '1', origin: ORIGIN }

/** Logs in as the seeded admin and returns the session cookie header. */
export async function login(app: FastifyInstance, ip = '203.0.113.10'): Promise<string> {
  const res = await app.inject({ method: 'POST', url: '/api/v1/admin/auth/login', headers: { ...csrf, 'x-forwarded-for': ip }, payload: ADMIN })
  if (res.statusCode !== 200) throw new Error(`login failed: ${res.statusCode} ${res.body}`)
  const cookie = res.cookies.find((c) => c.name === 'avio_admin')
  if (!cookie) throw new Error('no session cookie')
  return `avio_admin=${cookie.value}`
}

export const leadBody = (overrides: Record<string, unknown> = {}) => ({
  type: 'callback', name: 'Sarah Thompson', phone: '(416) 555-0142', need: 'points', preferredTime: 'Afternoon', consent: true,
  landingPath: '/help/points-redemption', utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'points-help', gclid: 'test-gclid', ...overrides,
})

export const key = () => `test-${crypto.randomUUID()}`

export const json = <T>(body: string): T => JSON.parse(body) as T
