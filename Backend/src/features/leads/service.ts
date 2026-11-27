import { createHash } from 'node:crypto'
import { type DatabasePool, withTransaction } from '@avio/database'
import { problems } from '../../platform/http/problems.js'
import type { LeadBody } from './schema.js'

export type LeadReceipt = { reference: string; status: 'received'; duplicate: boolean }

const DUPLICATE_WINDOW_MINUTES = 15

/** Canonical hash of the fields that define one callback intent. */
function fingerprint(body: LeadBody): string {
  const canonical = JSON.stringify([body.type, body.name.toLowerCase(), body.phone, body.email, body.need, body.message, body.preferredTime])
  return createHash('sha256').update(canonical).digest('hex')
}

const reference = (id: string): string => `AV-${id.slice(0, 8).toUpperCase()}`

/** Same key + same details → the original receipt; same key + different details → 409. */
function receiptFor(row: { id: string; fingerprint: string }, print: string): LeadReceipt {
  if (row.fingerprint !== print) throw problems.conflict('idempotencyConflict', 'This request was already submitted with different details.')
  return { reference: reference(row.id), status: 'received', duplicate: true }
}

/**
 * One logical submission creates at most one lead:
 * - the same Idempotency-Key replays the original receipt (or 409 if the body changed);
 * - the same phone + need within 15 minutes is treated as the same request, whatever the key.
 */
export class LeadService {
  constructor(private readonly pool: DatabasePool) {}

  /** Replays a receipt for a key that already committed, so client retries never spend rate-limit budget. */
  async replay(body: LeadBody, idempotencyKey: string): Promise<LeadReceipt | null> {
    const existing = await this.pool.query<{ id: string; fingerprint: string }>('SELECT id, fingerprint FROM leads WHERE idempotency_key = $1', [idempotencyKey])
    const row = existing.rows[0]
    return row ? receiptFor(row, fingerprint(body)) : null
  }

  async submit(body: LeadBody, idempotencyKey: string, ipHash: string): Promise<LeadReceipt> {
    const print = fingerprint(body)
    return withTransaction(this.pool, async (client) => {
      const existingKey = await client.query<{ id: string; fingerprint: string }>(
        'SELECT id, fingerprint FROM leads WHERE idempotency_key = $1',
        [idempotencyKey],
      )
      const keyRow = existingKey.rows[0]
      if (keyRow) return receiptFor(keyRow, print)

      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`lead:${body.phone}`])
      const recent = await client.query<{ id: string }>(
        `SELECT id FROM leads WHERE phone = $1 AND need = $2
           AND created_at > now() - make_interval(mins => $3) ORDER BY created_at DESC LIMIT 1`,
        [body.phone, body.need, DUPLICATE_WINDOW_MINUTES],
      )
      const recentRow = recent.rows[0]
      if (recentRow) return { reference: reference(recentRow.id), status: 'received', duplicate: true }

      const inserted = await client.query<{ id: string }>(
        `INSERT INTO leads (idempotency_key, fingerprint, type, name, phone, email, need, message, preferred_time,
            landing_path, utm_source, utm_medium, utm_campaign, utm_term, gclid, ip_hash)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (idempotency_key) DO NOTHING RETURNING id`,
        [idempotencyKey, print, body.type, body.name, body.phone, body.email, body.need, body.message,
          body.preferredTime, body.landingPath, body.utmSource, body.utmMedium, body.utmCampaign,
          body.utmTerm, body.gclid, ipHash],
      )
      const row = inserted.rows[0]
      if (!row) {
        // Another transaction committed this key between our read and insert: replay or report the conflict.
        const winner = await client.query<{ id: string; fingerprint: string }>('SELECT id, fingerprint FROM leads WHERE idempotency_key = $1', [idempotencyKey])
        const winnerRow = winner.rows[0]
        if (!winnerRow) throw problems.conflict('operationInProgress', 'This request is already being processed.')
        return receiptFor(winnerRow, print)
      }
      return { reference: reference(row.id), status: 'received', duplicate: false }
    })
  }
}
