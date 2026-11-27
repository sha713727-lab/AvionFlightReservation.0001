import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import { loadDatabaseUrl } from './env.js'

const MIGRATIONS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../migrations')
const ADVISORY_LOCK_KEY = 4_204_202_601

function checksum(sql: string): string {
  return createHash('sha256').update(sql).digest('hex')
}

/** Applies pending migrations in order inside one locked run. Applied files are immutable (checksum drift fails). */
async function migrate(): Promise<void> {
  const client = new pg.Client({ connectionString: loadDatabaseUrl() })
  await client.connect()
  try {
    await client.query('SELECT pg_advisory_lock($1)', [ADVISORY_LOCK_KEY])
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`)

    const applied = new Map<string, string>()
    const rows = await client.query<{ name: string; checksum: string }>('SELECT name, checksum FROM schema_migrations')
    for (const row of rows.rows) applied.set(row.name, row.checksum)

    const files = (await readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith('.sql')).sort()
    for (const file of files) {
      const sql = await readFile(path.join(MIGRATIONS_DIR, file), 'utf8')
      const sum = checksum(sql)
      const existing = applied.get(file)
      if (existing) {
        if (existing !== sum) throw new Error(`Migration ${file} was changed after it was applied.`)
        continue
      }
      await client.query('BEGIN')
      try {
        await client.query(sql)
        await client.query('INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)', [file, sum])
        await client.query('COMMIT')
        console.info(`Applied ${file}`)
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      }
    }
    console.info('Migrations up to date.')
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [ADVISORY_LOCK_KEY]).catch(() => undefined)
    await client.end()
  }
}

migrate().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
