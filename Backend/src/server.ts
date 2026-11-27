import { createPool } from '@avio/database'
import { buildApp } from './app/buildApp.js'
import { SessionStore } from './platform/auth/sessions.js'
import { loadConfig } from './platform/config.js'
import { RateLimiter } from './platform/rateLimit/rateLimiter.js'

const config = loadConfig()
let logIdleError = (error: Error) => console.error('Idle database connection failed', error.message)
const pool = createPool({ connectionString: config.DATABASE_URL, max: config.DB_POOL_MAX, onIdleError: (error) => logIdleError(error) })
const rateLimiter = new RateLimiter(pool)
const app = await buildApp({ config, pool, rateLimiter, sessions: new SessionStore(pool, config.ADMIN_SESSION_HOURS) })
logIdleError = (error) => app.log.warn({ err: error }, 'Idle database connection failed; the pool will reconnect')

const pruneTimer = setInterval(() => {
  rateLimiter.prune().catch((error: unknown) => app.log.warn({ err: error }, 'Rate limit prune failed'))
}, 300_000)
pruneTimer.unref()

async function shutdown(signal: string): Promise<void> {
  app.log.info({ signal }, 'Shutting down')
  clearInterval(pruneTimer)
  await app.close()
  await pool.end()
  process.exit(0)
}

process.on('SIGTERM', () => void shutdown('SIGTERM'))
process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('unhandledRejection', (reason) => {
  app.log.fatal({ err: reason }, 'Unhandled rejection')
  process.exit(1)
})

await app.listen({ host: config.HOST, port: config.PORT })
