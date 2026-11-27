import { createHmac } from 'node:crypto'
import type { DatabasePool } from '@avio/database'
import type { FastifyRequest } from 'fastify'
import type { SessionStore } from './auth/sessions.js'
import type { AppConfig } from './config.js'
import type { RateLimiter } from './rateLimit/rateLimiter.js'

export type AppContext = {
  config: AppConfig
  pool: DatabasePool
  sessions: SessionStore
  rateLimiter: RateLimiter
}

/** Stable, non-reversible client identifier (Fastify resolves request.ip with the configured trusted hop count). */
export function clientKey(config: AppConfig, request: FastifyRequest): string {
  return createHmac('sha256', config.IP_HASH_SECRET).update(request.ip).digest('hex').slice(0, 32)
}
