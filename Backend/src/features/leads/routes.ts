import { z } from 'zod'
import type { FastifyInstance } from 'fastify'
import { type AppContext, clientKey } from '../../platform/context.js'
import { problems } from '../../platform/http/problems.js'
import { parseInput } from '../../platform/http/validate.js'
import { RATE_RULES } from '../../platform/rateLimit/rateLimiter.js'
import { idempotencyKeySchema, leadBodySchema } from './schema.js'
import { LeadService } from './service.js'

export function registerLeadRoutes(app: FastifyInstance, context: AppContext): void {
  const service = new LeadService(context.pool)

  app.post('/leads', { bodyLimit: 16 * 1024 }, async (request, reply) => {
    const { idempotencyKey } = parseInput(z.object({ idempotencyKey: idempotencyKeySchema }), { idempotencyKey: request.headers['idempotency-key'] })
    const body = parseInput(leadBodySchema, request.body)
    if (body.website) throw problems.validation([{ field: 'body', message: 'Invalid submission' }])

    const ipHash = clientKey(context.config, request)
    const replayed = await service.replay(body, idempotencyKey)
    if (!replayed) await context.rateLimiter.consume(RATE_RULES.leadSubmit, ipHash)
    const receipt = replayed ?? (await service.submit(body, idempotencyKey, ipHash))

    reply.header('Cache-Control', 'no-store')
    return reply.code(receipt.duplicate ? 200 : 201).send({ data: receipt })
  })
}
