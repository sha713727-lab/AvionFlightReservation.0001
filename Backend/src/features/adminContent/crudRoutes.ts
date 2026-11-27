import type { FastifyInstance, preHandlerHookHandler } from 'fastify'
import { z } from 'zod'
import type { AppContext } from '../../platform/context.js'
import { problems } from '../../platform/http/problems.js'
import { camelize } from '../../platform/http/rows.js'
import { parseInput } from '../../platform/http/validate.js'
import { columnsOf, RESOURCES, type ResourceDefinition, toSnake } from './resources.js'

const idParams = z.object({ id: z.uuid() })
const expectedVersion = z.object({ expectedUpdatedAt: z.iso.datetime().optional() }).passthrough()

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === '23505'
}

function registerResource(app: FastifyInstance, context: AppContext, resource: ResourceDefinition, guard: preHandlerHookHandler[]) {
  const columns = columnsOf(resource.schema)
  const snake = columns.map(toSnake)
  const base = `/admin/${resource.path}`
  const jsonColumns = new Set(resource.jsonColumns ?? [])
  const prepare = (raw: Record<string, unknown>) => {
    const body = resource.transform ? resource.transform(raw) : raw
    return columns.map((key) => (jsonColumns.has(key) ? JSON.stringify(body[key]) : body[key]))
  }

  app.get(base, { preHandler: guard }, async () => {
    const result = await context.pool.query(`SELECT * FROM ${resource.table} ORDER BY ${resource.orderBy} LIMIT 200`)
    return { data: result.rows.map(camelize) }
  })

  app.post(base, { preHandler: guard, bodyLimit: 64 * 1024 }, async (request, reply) => {
    const body = asRecord(parseInput(resource.schema.strict(), request.body))
    try {
      const result = await context.pool.query(
        `INSERT INTO ${resource.table} (${snake.join(', ')}) VALUES (${snake.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
        prepare(body),
      )
      return reply.code(201).send({ data: camelize(result.rows[0] ?? {}) })
    } catch (error) {
      if (isUniqueViolation(error)) throw problems.conflict('duplicate', `${resource.label} with this slug already exists.`)
      throw error
    }
  })

  app.put(`${base}/:id`, { preHandler: guard, bodyLimit: 64 * 1024 }, async (request) => {
    const { id } = parseInput(idParams, request.params)
    const { expectedUpdatedAt, ...rest } = parseInput(expectedVersion, request.body)
    const body = asRecord(parseInput(resource.schema.strict(), rest))
    const versioned = resource.table !== 'reviews'
    const versionClause = expectedUpdatedAt && versioned ? ` AND date_trunc('milliseconds', updated_at) = $${columns.length + 2}::timestamptz` : ''
    const params = [...prepare(body), id, ...(versionClause ? [expectedUpdatedAt] : [])]
    const touch = versioned ? ', updated_at = now()' : ''
    try {
      const result = await context.pool.query(
        `UPDATE ${resource.table} SET ${snake.map((column, i) => `${column} = $${i + 1}`).join(', ')}${touch}
          WHERE id = $${columns.length + 1}${versionClause} RETURNING *`,
        params,
      )
      if (result.rows[0]) return { data: camelize(result.rows[0]) }
    } catch (error) {
      if (isUniqueViolation(error)) throw problems.conflict('duplicate', `${resource.label} with this slug already exists.`)
      throw error
    }
    const exists = await context.pool.query(`SELECT 1 FROM ${resource.table} WHERE id = $1`, [id])
    if (exists.rowCount) throw problems.conflict('staleVersion', 'Someone else changed this item. Reload and try again.')
    throw problems.notFound(resource.label)
  })

  app.delete(`${base}/:id`, { preHandler: guard }, async (request, reply) => {
    const { id } = parseInput(idParams, request.params)
    const result = await context.pool.query(`DELETE FROM ${resource.table} WHERE id = $1`, [id])
    if (!result.rowCount) throw problems.notFound(resource.label)
    return reply.code(204).send()
  })
}


/** Schemas here are z.object(...), so a successful parse is always a plain record. */
const asRecord = (value: unknown): Record<string, unknown> => value as Record<string, unknown>

export function registerCrudRoutes(app: FastifyInstance, context: AppContext, guard: preHandlerHookHandler[]): void {
  for (const resource of RESOURCES) registerResource(app, context, resource, guard)
}
