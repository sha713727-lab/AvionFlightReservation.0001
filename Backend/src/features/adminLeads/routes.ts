import type { FastifyInstance, preHandlerHookHandler } from 'fastify'
import { z } from 'zod'
import type { AppContext } from '../../platform/context.js'
import { problems } from '../../platform/http/problems.js'
import { camelize } from '../../platform/http/rows.js'
import { parseInput } from '../../platform/http/validate.js'

const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost', 'spam'] as const

const listQuery = z.object({
  status: z.enum(STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z\|[0-9a-f-]{36}$/).optional(),
})

const updateBody = z.object({ status: z.enum(STATUSES), notes: z.string().trim().max(2000).nullable() }).strict()

const LEAD_COLUMNS = `id, type, status, name, phone, email, need, message, preferred_time, landing_path,
  utm_source, utm_medium, utm_campaign, utm_term, gclid, notes, created_at, updated_at`

export function registerAdminLeadRoutes(app: FastifyInstance, context: AppContext, guard: preHandlerHookHandler[]): void {
  /** Keyset pagination on (created_at, id), newest first. */
  app.get('/admin/leads', { preHandler: guard }, async (request) => {
    const query = parseInput(listQuery, request.query)
    const params: unknown[] = []
    const where: string[] = []
    if (query.status) {
      params.push(query.status)
      where.push(`status = $${params.length}`)
    }
    if (query.cursor) {
      const [createdAt, id] = query.cursor.split('|')
      params.push(createdAt, id)
      where.push(`(created_at, id) < ($${params.length - 1}::timestamptz, $${params.length}::uuid)`)
    }
    params.push(query.limit + 1)
    const result = await context.pool.query(
      `SELECT ${LEAD_COLUMNS} FROM leads ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
        ORDER BY created_at DESC, id DESC LIMIT $${params.length}`,
      params,
    )
    const rows = result.rows.slice(0, query.limit).map(camelize)
    const last = rows.at(-1) as { createdAt: string; id: string } | undefined
    const nextCursor = result.rows.length > query.limit && last ? `${last.createdAt}|${last.id}` : null
    return { data: rows, page: { nextCursor } }
  })

  app.get('/admin/dashboard', { preHandler: guard }, async () => {
    const [byStatus, byDay, bySource] = await Promise.all([
      context.pool.query(`SELECT status, count(*)::int AS count FROM leads GROUP BY status`),
      context.pool.query(
        `SELECT to_char(d, 'YYYY-MM-DD') AS day, count(l.id)::int AS count
           FROM generate_series(current_date - 13, current_date, interval '1 day') d
           LEFT JOIN leads l ON l.created_at >= d AND l.created_at < d + interval '1 day'
          GROUP BY d ORDER BY d`,
      ),
      context.pool.query(
        `SELECT coalesce(utm_source, 'direct') AS source, count(*)::int AS count FROM leads
          WHERE created_at > now() - interval '30 days' GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
      ),
    ])
    return { data: { byStatus: byStatus.rows, byDay: byDay.rows, bySource: bySource.rows } }
  })

  app.put('/admin/leads/:id', { preHandler: guard, bodyLimit: 8 * 1024 }, async (request) => {
    const { id } = parseInput(z.object({ id: z.uuid() }), request.params)
    const body = parseInput(updateBody, request.body)
    const result = await context.pool.query(
      `UPDATE leads SET status = $1, notes = $2, updated_at = now() WHERE id = $3 RETURNING ${LEAD_COLUMNS}`,
      [body.status, body.notes, id],
    )
    if (!result.rows[0]) throw problems.notFound('Lead')
    return { data: camelize(result.rows[0]) }
  })

  app.delete('/admin/leads/:id', { preHandler: guard }, async (request, reply) => {
    const { id } = parseInput(z.object({ id: z.uuid() }), request.params)
    const result = await context.pool.query('DELETE FROM leads WHERE id = $1 RETURNING id', [id])
    if (!result.rows[0]) throw problems.notFound('Lead')
    return reply.code(204).send()
  })
}
