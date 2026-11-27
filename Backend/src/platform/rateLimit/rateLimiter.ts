import type { DatabasePool } from '@avio/database'
import { problems } from '../http/problems.js'

export type RateRule = { name: string; limit: number; windowSeconds: number }

export const RATE_RULES = {
  leadSubmit: { name: 'lead', limit: 5, windowSeconds: 600 },
  adminLogin: { name: 'login', limit: 5, windowSeconds: 900 },
  adminWrite: { name: 'admin-write', limit: 60, windowSeconds: 60 },
} as const satisfies Record<string, RateRule>

/**
 * Atomic fixed-window limiter stored in PostgreSQL, shared by every instance.
 * Fails closed: if the store cannot be reached the protected operation is refused.
 */
export class RateLimiter {
  constructor(private readonly pool: DatabasePool) {}

  async consume(rule: RateRule, subject: string): Promise<void> {
    const bucket = `${rule.name}:${subject}`
    let hits: number
    let retryAfter: number
    try {
      const result = await this.pool.query<{ hits: number; retry_after: number }>(
        `INSERT INTO rate_limits (bucket, hits, window_ends)
         VALUES ($1, 1, now() + make_interval(secs => $2))
         ON CONFLICT (bucket) DO UPDATE SET
           hits = CASE WHEN rate_limits.window_ends <= now() THEN 1 ELSE rate_limits.hits + 1 END,
           window_ends = CASE WHEN rate_limits.window_ends <= now()
             THEN now() + make_interval(secs => $2) ELSE rate_limits.window_ends END
         RETURNING hits, GREATEST(1, CEIL(EXTRACT(EPOCH FROM (window_ends - now()))))::int AS retry_after`,
        [bucket, rule.windowSeconds],
      )
      const row = result.rows[0]
      if (!row) throw new Error('Rate limit upsert returned no row')
      hits = row.hits
      retryAfter = row.retry_after
    } catch {
      throw problems.unavailable()
    }
    if (hits > rule.limit) throw problems.rateLimited(retryAfter)
  }

  /** Removes expired buckets; called opportunistically, bounded per call. */
  async prune(): Promise<void> {
    await this.pool.query(
      'DELETE FROM rate_limits WHERE bucket IN (SELECT bucket FROM rate_limits WHERE window_ends < now() LIMIT 500)',
    )
  }
}
