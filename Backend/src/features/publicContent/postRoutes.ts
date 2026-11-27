import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import type { AppContext } from '../../platform/context.js'
import { problems } from '../../platform/http/problems.js'
import { camelize } from '../../platform/http/rows.js'
import { parseInput } from '../../platform/http/validate.js'
import { POST_CARD_COLUMNS } from './repository.js'

const PUBLISHED = `status = 'published' AND published_at <= now()`
const CACHE = 'public, max-age=30, s-maxage=60, stale-while-revalidate=300'

const listQuery = z.object({
  category: z.string().trim().max(40).optional(),
  q: z.string().trim().max(80).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  cursor: z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z\|[0-9a-f-]{36}$/).optional(),
})

/** Published blog posts: keyset pagination on (published_at, id), newest first. */
export function registerPostRoutes(app: FastifyInstance, context: AppContext): void {
  app.get('/posts', async (request, reply) => {
    const query = parseInput(listQuery, request.query)
    const params: unknown[] = []
    const where = [PUBLISHED]
    if (query.category) {
      params.push(query.category)
      where.push(`category = $${params.length}`)
    }
    if (query.q) {
      params.push(`%${query.q.replace(/[%_\\]/g, '\\$&')}%`)
      where.push(`(title ILIKE $${params.length} OR excerpt ILIKE $${params.length})`)
    }
    if (query.cursor) {
      const [publishedAt, id] = query.cursor.split('|')
      params.push(publishedAt, id)
      where.push(`(published_at, id) < ($${params.length - 1}::timestamptz, $${params.length}::uuid)`)
    }
    params.push(query.limit + 1)
    const [rows, categories] = await Promise.all([
      context.pool.query(
        `SELECT id, ${POST_CARD_COLUMNS} FROM posts WHERE ${where.join(' AND ')}
          ORDER BY published_at DESC, id DESC LIMIT $${params.length}`,
        params,
      ),
      context.pool.query(`SELECT category, count(*)::int AS count FROM posts WHERE ${PUBLISHED} GROUP BY category ORDER BY category`),
    ])
    const page = rows.rows.slice(0, query.limit).map(camelize) as { id: string; publishedAt: string }[]
    const last = page.at(-1)
    reply.header('Cache-Control', CACHE)
    return {
      data: page,
      categories: categories.rows,
      page: { nextCursor: rows.rows.length > query.limit && last ? `${last.publishedAt}|${last.id}` : null },
    }
  })

  app.get('/posts/:slug', async (request, reply) => {
    const { slug } = parseInput(z.object({ slug: z.string().regex(/^[a-z0-9-]{1,120}$/) }), request.params)
    const result = await context.pool.query<{ category: string } & Record<string, unknown>>(
      `SELECT ${POST_CARD_COLUMNS}, body, meta_title, meta_description, updated_at FROM posts WHERE slug = $1 AND ${PUBLISHED}`,
      [slug],
    )
    const post = result.rows[0]
    if (!post) throw problems.notFound('Post')
    const related = await context.pool.query(
      `SELECT ${POST_CARD_COLUMNS} FROM posts WHERE ${PUBLISHED} AND slug <> $1
        ORDER BY (category = $2) DESC, published_at DESC LIMIT 3`,
      [slug, post.category],
    )
    reply.header('Cache-Control', CACHE)
    return { data: { ...camelize(post), related: related.rows.map(camelize) } }
  })
}
