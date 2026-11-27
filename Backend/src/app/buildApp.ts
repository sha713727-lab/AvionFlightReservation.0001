import cookie from '@fastify/cookie'
import multipart from '@fastify/multipart'
import helmet from '@fastify/helmet'
import Fastify, { type FastifyInstance } from 'fastify'
import { registerAdminAuthRoutes } from '../features/adminAuth/routes.js'
import { registerCrudRoutes } from '../features/adminContent/crudRoutes.js'
import { registerSingletonRoutes } from '../features/adminContent/singletonRoutes.js'
import { registerAdminLeadRoutes } from '../features/adminLeads/routes.js'
import { registerAdminMediaRoutes, registerMediaFileRoute } from '../features/media/routes.js'
import { registerPostRoutes } from '../features/publicContent/postRoutes.js'
import { registerLeadRoutes } from '../features/leads/routes.js'
import { registerPublicContentRoutes } from '../features/publicContent/routes.js'
import { createRequireAdmin } from '../platform/auth/requireAdmin.js'
import type { AppContext } from '../platform/context.js'
import { errorHandler } from '../platform/http/errorHandler.js'
import { RATE_RULES } from '../platform/rateLimit/rateLimiter.js'

export async function buildApp(context: AppContext): Promise<FastifyInstance> {
  const { config } = context
  const app = Fastify({
    logger: {
      level: config.LOG_LEVEL,
      redact: ['req.headers.cookie', 'req.headers.authorization', 'res.headers["set-cookie"]'],
      ...(config.NODE_ENV === 'development' ? { transport: { target: 'pino-pretty' } } : {}),
    },
    trustProxy: (_address: string, hop: number) => hop < config.TRUST_PROXY_HOPS,
    bodyLimit: 32 * 1024,
    requestTimeout: 10_000,
    connectionTimeout: 10_000,
    genReqId: () => crypto.randomUUID(),
  })

  await app.register(helmet, { contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } } })
  await app.register(cookie)
  await app.register(multipart, { limits: { files: 1, fields: 2, fieldSize: 1024 } })

  // CORS: exact allowlist only. The Next.js app calls through its own /api rewrite (same origin) in normal use.
  app.addHook('onRequest', async (request, reply) => {
    const origin = request.headers.origin
    if (!origin || !config.CORS_ORIGINS.includes(origin)) return
    reply.header('Access-Control-Allow-Origin', origin)
    reply.header('Access-Control-Allow-Credentials', 'true')
    reply.header('Vary', 'Origin')
    if (request.method === 'OPTIONS') {
      reply.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE')
      reply.header('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key, X-Avio-Csrf')
      return reply.code(204).send()
    }
  })

  app.setErrorHandler(errorHandler)

  const requireAdmin = createRequireAdmin(context)
  const adminWriteLimit = async (request: { method: string; admin?: { adminId: string } }) => {
    if (request.method !== 'GET' && request.admin) await context.rateLimiter.consume(RATE_RULES.adminWrite, request.admin.adminId)
  }
  const guard = [requireAdmin, adminWriteLimit]

  await app.register(
    (api, _options, done) => {
      registerPublicContentRoutes(api, context)
      registerPostRoutes(api, context)
      registerAdminMediaRoutes(api, context, guard)
      registerLeadRoutes(api, context)
      registerAdminAuthRoutes(api, context)
      registerAdminLeadRoutes(api, context, guard)
      registerCrudRoutes(api, context, guard)
      registerSingletonRoutes(api, context, guard)
      done()
    },
    { prefix: '/api/v1' },
  )
  registerMediaFileRoute(app, context)

  return app
}
