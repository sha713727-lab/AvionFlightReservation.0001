import { createHash, randomBytes } from 'node:crypto'
import type { DatabasePool } from '@avio/database'

export const SESSION_COOKIE = 'avio_admin'

export type AdminIdentity = { adminId: string; email: string; sessionId: string }

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex')

/** Server-side sessions: the cookie holds a random token, the database holds only its hash. Revocable. */
export class SessionStore {
  constructor(
    private readonly pool: DatabasePool,
    private readonly ttlHours: number,
  ) {}

  async create(adminId: string): Promise<{ token: string; expiresAt: Date }> {
    const token = randomBytes(32).toString('base64url')
    const expiresAt = new Date(Date.now() + this.ttlHours * 3_600_000)
    await this.pool.query('INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES ($1, $2, $3)', [
      hashToken(token),
      adminId,
      expiresAt,
    ])
    return { token, expiresAt }
  }

  async resolve(token: string): Promise<AdminIdentity | null> {
    const result = await this.pool.query<{ session_id: string; admin_id: string; email: string }>(
      `SELECT s.id AS session_id, a.id AS admin_id, a.email
         FROM admin_sessions s JOIN admin_users a ON a.id = s.admin_id
        WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > now()`,
      [hashToken(token)],
    )
    const row = result.rows[0]
    return row ? { adminId: row.admin_id, email: row.email, sessionId: row.session_id } : null
  }

  async revoke(sessionId: string): Promise<void> {
    await this.pool.query('UPDATE admin_sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL', [sessionId])
  }

  /** Signs the admin out everywhere, e.g. after a password change. */
  async revokeAll(adminId: string): Promise<void> {
    await this.pool.query('UPDATE admin_sessions SET revoked_at = now() WHERE admin_id = $1 AND revoked_at IS NULL', [adminId])
  }
}
