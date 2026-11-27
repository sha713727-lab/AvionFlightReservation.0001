import type { FastifyReply, FastifyRequest } from 'fastify'
import type { AppContext } from '../context.js'
import { problems } from '../http/problems.js'
import { type AdminIdentity, SESSION_COOKIE } from './sessions.js'

declare module 'fastify' {
  interface FastifyRequest {
    admin?: AdminIdentity
  }
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Cookie session guard. Mutations also need the custom CSRF header and an allowed Origin:
 * cross-site forms cannot set custom headers, and SameSite=Strict blocks the cookie cross-site.
 */
export function createRequireAdmin(context: AppContext) {
  return async function requireAdmin(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
    if (!SAFE_METHODS.has(request.method)) {
      if (request.headers['x-avio-csrf'] !== '1') throw problems.forbidden()
      const origin = request.headers.origin
      if (origin && !context.config.CORS_ORIGINS.includes(origin)) throw problems.forbidden()
    }
    const token = request.cookies[SESSION_COOKIE]
    if (!token) throw problems.unauthorized()
    const admin = await context.sessions.resolve(token)
    if (!admin) throw problems.unauthorized()
    request.admin = admin
  }
}

export function currentAdmin(request: FastifyRequest): AdminIdentity {
  if (!request.admin) throw problems.unauthorized()
  return request.admin
}
