import { randomBytes, scryptSync } from 'node:crypto'
import pg from 'pg'
import { loadDatabaseUrl } from '../src/env.js'
import { CONTENT_BLOCKS } from './data/content-blocks.js'
import { CONTENT_BLOCKS_V21 } from './data/blocks-v21.js'
import { POSTS_A } from './data/posts-a.js'
import { POSTS_B } from './data/posts-b.js'
import { SERVICE_DETAILS } from './data/service-details.js'
import { LANDING_PAGES } from './data/landing-pages.js'
import { LEGAL_PAGES } from './data/legal.js'
import { SERVICES } from './data/services.js'
import { DESTINATIONS, FAQS, SITE_SETTINGS } from './data/site.js'

type Row = Record<string, unknown>

const JSON_KEYS = new Set(['items', 'steps', 'scenarios', 'faqs'])

const toSnake = (key: string): string => key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`)

/** Same format as Backend/src/platform/auth/password.ts: scrypt$N$salt$hash */
function hashPassword(password: string): string {
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 })
  return `scrypt$16384$${salt.toString('base64')}$${hash.toString('base64')}`
}

/** Inserts a row only when its key is missing, so admin edits are never overwritten by a re-seed. */
async function insertMissing(client: pg.Client, table: string, conflict: string, row: Row): Promise<void> {
  const keys = Object.keys(row)
  const columns = keys.map(toSnake).join(', ')
  const params = keys.map((_, index) => `$${index + 1}`).join(', ')
  const values = keys.map((key) => {
    const value = row[key]
    return JSON_KEYS.has(key) ? JSON.stringify(value) : value
  })
  await client.query(
    `INSERT INTO ${table} (${columns}) VALUES (${params}) ON CONFLICT (${conflict}) DO NOTHING`,
    values,
  )
}

async function insertIfEmpty(client: pg.Client, table: string, rows: Row[]): Promise<void> {
  const count = await client.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${table}`)
  if ((count.rows[0]?.n ?? 0) > 0) return
  for (const row of rows) {
    const keys = Object.keys(row)
    await client.query(
      `INSERT INTO ${table} (${keys.map(toSnake).join(', ')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')})`,
      keys.map((key) => row[key]),
    )
  }
}

async function seedAdmin(client: pg.Client): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!email || !password) {
    console.info('SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set: skipping admin account.')
    return
  }
  if (password.length < 12) throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters.')
  await client.query(
    'INSERT INTO admin_users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING',
    [email, hashPassword(password)],
  )
  console.info(`Admin account ready for ${email}`)
}

async function main(): Promise<void> {
  const client = new pg.Client({ connectionString: loadDatabaseUrl() })
  await client.connect()
  try {
    await client.query('BEGIN')
    await insertMissing(client, 'site_settings', 'id', SITE_SETTINGS)
    for (const block of CONTENT_BLOCKS) await insertMissing(client, 'content_blocks', 'key', block)
    for (const service of SERVICES) await insertMissing(client, 'services', 'slug', service)
    for (const page of LANDING_PAGES) await insertMissing(client, 'landing_pages', 'slug', page)
    for (const page of LEGAL_PAGES) await insertMissing(client, 'legal_pages', 'slug', page)
    for (const block of CONTENT_BLOCKS_V21) await insertMissing(client, 'content_blocks', 'key', block)
    for (const post of [...POSTS_A, ...POSTS_B]) {
      await insertMissing(client, 'posts', 'slug', { ...post, status: 'published', publishedAt: new Date() })
    }
    for (const [slug, detail] of Object.entries(SERVICE_DETAILS)) {
      await client.query(
        `UPDATE services SET overview = $2, audience = $3, steps = $4::jsonb, scenarios = $5::jsonb, faqs = $6::jsonb
          WHERE slug = $1 AND overview = ''`,
        [slug, detail.overview, detail.audience, JSON.stringify(detail.steps), JSON.stringify(detail.scenarios), JSON.stringify(detail.faqs)],
      )
    }
    await insertIfEmpty(client, 'destinations', DESTINATIONS)
    await insertIfEmpty(client, 'faqs', FAQS)
    await seedAdmin(client)
    await client.query('COMMIT')
    console.info('Seed complete.')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
