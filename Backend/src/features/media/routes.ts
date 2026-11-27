import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import type { FastifyInstance, preHandlerHookHandler } from 'fastify'
import { z } from 'zod'
import type { AppContext } from '../../platform/context.js'
import { problems } from '../../platform/http/problems.js'
import { camelize } from '../../platform/http/rows.js'
import { parseInput } from '../../platform/http/validate.js'
import { removeStored, storeUpload } from './storage.js'

const MIME: Record<string, string> = { webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm' }
const FILE_NAME = /^[0-9a-f-]{36}\.(webp|mp4|webm)$/

/** Public file serving for uploaded media: strict name pattern, no directory traversal possible. */
export function registerMediaFileRoute(app: FastifyInstance, context: AppContext): void {
  const root = path.resolve(context.config.MEDIA_DIR)
  app.get('/media/:file', async (request, reply) => {
    const { file } = request.params as { file: string }
    if (!FILE_NAME.test(file)) throw problems.notFound('File')
    const full = path.join(root, file)
    const info = await stat(full).catch(() => null)
    if (!info?.isFile()) throw problems.notFound('File')
    const ext = file.split('.').pop() ?? ''
    return reply
      .header('Content-Type', MIME[ext] ?? 'application/octet-stream')
      .header('Content-Length', info.size)
      .header('Cache-Control', 'public, max-age=31536000, immutable')
      .header('X-Content-Type-Options', 'nosniff')
      .send(createReadStream(full))
  })
}

export function registerAdminMediaRoutes(app: FastifyInstance, context: AppContext, guard: preHandlerHookHandler[]): void {
  const { config } = context
  const limits = { imageBytes: config.MEDIA_MAX_IMAGE_MB * 1024 * 1024, videoBytes: config.MEDIA_MAX_VIDEO_MB * 1024 * 1024 }

  app.get('/admin/media', { preHandler: guard }, async (request) => {
    const { kind } = parseInput(z.object({ kind: z.enum(['image', 'video']).optional() }), request.query)
    const result = await context.pool.query(
      `SELECT * FROM media ${kind ? 'WHERE kind = $1' : ''} ORDER BY created_at DESC, id DESC LIMIT 200`,
      kind ? [kind] : [],
    )
    return { data: result.rows.map(camelize) }
  })

  app.post('/admin/media', { preHandler: guard }, async (request, reply) => {
    const part = await request.file({ limits: { fileSize: limits.videoBytes, files: 1, fields: 2 } })
    if (!part) throw problems.validation([{ field: 'file', message: 'Choose a file to upload' }])
    const bytes = await part.toBuffer()
    if (part.file.truncated) throw problems.validation([{ field: 'file', message: 'File is too large' }])
    const altField = part.fields.alt
    const alt = altField && 'value' in altField ? String(altField.value).trim().slice(0, 200) : ''
    const stored = await storeUpload(path.resolve(config.MEDIA_DIR), bytes, limits)
    const result = await context.pool.query(
      `INSERT INTO media (kind, url, file_name, mime_type, size_bytes, width, height, alt)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [stored.kind, stored.url, part.filename.slice(0, 200), stored.mimeType, stored.sizeBytes, stored.width, stored.height, alt],
    )
    return reply.code(201).send({ data: camelize(result.rows[0] ?? {}) })
  })

  app.put('/admin/media/:id', { preHandler: guard }, async (request) => {
    const { id } = parseInput(z.object({ id: z.uuid() }), request.params)
    const { alt } = parseInput(z.object({ alt: z.string().trim().max(200) }).strict(), request.body)
    const result = await context.pool.query('UPDATE media SET alt = $1 WHERE id = $2 RETURNING *', [alt, id])
    if (!result.rows[0]) throw problems.notFound('Media')
    return { data: camelize(result.rows[0]) }
  })

  app.delete('/admin/media/:id', { preHandler: guard }, async (request, reply) => {
    const { id } = parseInput(z.object({ id: z.uuid() }), request.params)
    const result = await context.pool.query<{ url: string }>('DELETE FROM media WHERE id = $1 RETURNING url', [id])
    const row = result.rows[0]
    if (!row) throw problems.notFound('Media')
    await removeStored(path.resolve(config.MEDIA_DIR), row.url.replace('/media/', ''))
    return reply.code(204).send()
  })
}
