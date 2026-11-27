import type { FastifyInstance, FastifyReply } from 'fastify'
import { z } from 'zod'
import { DUMMY_HASH, hashPassword, verifyPassword } from '../../platform/auth/password.js'
import { createRequireAdmin, currentAdmin } from '../../platform/auth/requireAdmin.js'
import { SESSION_COOKIE } from '../../platform/auth/sessions.js'
import { type AppContext, clientKey } from '../../platform/context.js'
import { problems } from '../../platform/http/problems.js'
import { parseInput } from '../../platform/http/validate.js'
import { RATE_RULES } from '../../platform/rateLimit/rateLimiter.js'

const loginSchema = z
  .object({ email: z.email().max(160).transform((value) => value.toLowerCase()), password: z.string().min(1).max(200) })
  .strict()

const passwordSchema = z
  .object({ currentPassword: z.string().min(1).max(200), newPassword: z.string().min(12, 'Use at least 12 characters').max(200) })
  .strict()

export function registerAdminAuthRoutes(app: FastifyInstance, context: AppContext): void {
  const requireAdmin = createRequireAdmin(context)
  const secure = context.config.NODE_ENV === 'production'

  const setCookie = (reply: FastifyReply, token: string, expires: Date) =>
    reply.setCookie(SESSION_COOKIE, token, { httpOnly: true, secure, sameSite: 'strict', path: '/', expires })

  app.post('/admin/auth/login', { bodyLimit: 4 * 1024 }, async (request, reply) => {
    if (request.headers['x-avio-csrf'] !== '1') throw problems.forbidden()
    const origin = request.headers.origin
    if (origin && !context.config.CORS_ORIGINS.includes(origin)) throw problems.forbidden()
    const body = parseInput(loginSchema, request.body)
    const subject = clientKey(context.config, request)
    await context.rateLimiter.consume(RATE_RULES.adminLogin, subject)
    await context.rateLimiter.consume(RATE_RULES.adminLogin, `email:${body.email}`)

    const result = await context.pool.query<{ id: string; password_hash: string }>(
      'SELECT id, password_hash FROM admin_users WHERE email = $1',
      [body.email],
    )
    const user = result.rows[0]
    const valid = await verifyPassword(body.password, user?.password_hash ?? DUMMY_HASH)
    if (!user || !valid) {
      throw problems.validation([{ field: 'password', message: 'Email or password is incorrect' }])
    }

    const session = await context.sessions.create(user.id)
    setCookie(reply, session.token, session.expiresAt)
    reply.header('Cache-Control', 'no-store')
    return { data: { email: body.email, expiresAt: session.expiresAt.toISOString() } }
  })

  app.post('/admin/auth/logout', { preHandler: requireAdmin }, async (request, reply) => {
    await context.sessions.revoke(currentAdmin(request).sessionId)
    reply.clearCookie(SESSION_COOKIE, { path: '/' })
    return reply.code(204).send()
  })

  app.get('/admin/auth/me', { preHandler: requireAdmin }, async (request, reply) => {
    reply.header('Cache-Control', 'no-store')
    return { data: { email: currentAdmin(request).email } }
  })

  app.put('/admin/auth/password', { preHandler: requireAdmin, bodyLimit: 4 * 1024 }, async (request, reply) => {
    const admin = currentAdmin(request)
    const body = parseInput(passwordSchema, request.body)
    await context.rateLimiter.consume(RATE_RULES.adminLogin, `password:${admin.adminId}`)
    const result = await context.pool.query<{ password_hash: string }>('SELECT password_hash FROM admin_users WHERE id = $1', [admin.adminId])
    const stored = result.rows[0]?.password_hash
    if (!stored || !(await verifyPassword(body.currentPassword, stored))) {
      throw problems.validation([{ field: 'currentPassword', message: 'Current password is incorrect' }])
    }
    await context.pool.query('UPDATE admin_users SET password_hash = $1 WHERE id = $2', [await hashPassword(body.newPassword), admin.adminId])
    await context.sessions.revokeAll(admin.adminId)
    const session = await context.sessions.create(admin.adminId)
    setCookie(reply, session.token, session.expiresAt)
    return { data: { updated: true } }
  })
}
