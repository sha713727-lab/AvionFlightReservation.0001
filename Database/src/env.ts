import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ENV_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env')

/** Loads Database/.env for CLI scripts (migrate, seed). Real environment variables win. */
export function loadDatabaseEnv(): void {
  if (!existsSync(ENV_FILE)) return
  for (const line of readFileSync(ENV_FILE, 'utf8').split('\n')) {
    const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim())
    if (match?.[1] && process.env[match[1]] === undefined) process.env[match[1]] = match[2] ?? ''
  }
}

export function loadDatabaseUrl(): string {
  loadDatabaseEnv()
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is required (see Database/.env.example).')
  return url
}
