import type { FastifyInstance, preHandlerHookHandler } from 'fastify'
import { z } from 'zod'
import type { AppContext } from '../../platform/context.js'
import { problems } from '../../platform/http/problems.js'
import { camelize } from '../../platform/http/rows.js'
import { parseInput } from '../../platform/http/validate.js'
import { columnsOf, toSnake } from './resources.js'
import { blockItemSchemas, blockSchema, legalPageSchema, settingsSchema } from './schemas.js'

const keyParams = z.object({ key: z.string().regex(/^[a-z0-9-]{1,60}$/) })

/** Settings, content blocks and legal pages: fixed rows edited in place. */
export function registerSingletonRoutes(app: FastifyInstance, context: AppContext, guard: preHandlerHookHandler[]): void {
  const settingColumns = columnsOf(settingsSchema)

  app.get('/admin/settings', { preHandler: guard }, async () => {
    const result = await context.pool.query('SELECT * FROM site_settings WHERE id = 1')
    if (!result.rows[0]) throw problems.notFound('Settings')
    return { data: camelize(result.rows[0]) }
  })

  app.put('/admin/settings', { preHandler: guard, bodyLimit: 32 * 1024 }, async (request) => {
    const body = parseInput(settingsSchema.strict(), request.body) as Record<string, unknown>
    const result = await context.pool.query(
      `UPDATE site_settings SET ${settingColumns.map((key, i) => `${toSnake(key)} = $${i + 1}`).join(', ')}, updated_at = now()
        WHERE id = 1 RETURNING *`,
      settingColumns.map((key) => body[key]),
    )
    return { data: camelize(result.rows[0] ?? {}) }
  })

  app.get('/admin/blocks', { preHandler: guard }, async () => {
    const result = await context.pool.query('SELECT * FROM content_blocks ORDER BY key LIMIT 100')
    return { data: result.rows.map(camelize) }
  })

  app.put('/admin/blocks/:key', { preHandler: guard, bodyLimit: 64 * 1024 }, async (request) => {
    const { key } = parseInput(keyParams, request.params)
    const body = parseInput(blockSchema.strict(), request.body)
    const itemSchema = blockItemSchemas[key] ?? z.array(z.never()).max(0)
    const items = parseInput(itemSchema, body.items)
    const result = await context.pool.query(
      `UPDATE content_blocks SET eyebrow = $1, title = $2, subtitle = $3, body = $4, items = $5::jsonb,
         is_enabled = $6, image_url = $7, image_alt = $8, video_url = $9, updated_at = now() WHERE key = $10 RETURNING *`,
      [body.eyebrow, body.title, body.subtitle, body.body, JSON.stringify(items), body.isEnabled, body.imageUrl, body.imageAlt, body.videoUrl, key],
    )
    if (!result.rows[0]) throw problems.notFound('Content block')
    return { data: camelize(result.rows[0]) }
  })

  app.get('/admin/legal', { preHandler: guard }, async () => {
    const result = await context.pool.query('SELECT * FROM legal_pages ORDER BY title LIMIT 50')
    return { data: result.rows.map(camelize) }
  })

  app.put('/admin/legal/:key', { preHandler: guard, bodyLimit: 64 * 1024 }, async (request) => {
    const { key } = parseInput(keyParams, request.params)
    const body = parseInput(legalPageSchema.strict(), request.body)
    const result = await context.pool.query(
      `UPDATE legal_pages SET title = $1, summary = $2, body = $3, meta_description = $4, updated_at = now()
        WHERE slug = $5 RETURNING *`,
      [body.title, body.summary, body.body, body.metaDescription, key],
    )
    if (!result.rows[0]) throw problems.notFound('Legal page')
    return { data: camelize(result.rows[0]) }
  })
}
