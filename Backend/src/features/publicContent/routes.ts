import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import type { AppContext } from '../../platform/context.js'
import { problems } from '../../platform/http/problems.js'
import { parseInput } from '../../platform/http/validate.js'
import { PublicContentRepository } from './repository.js'

const slugParams = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/) })

const PUBLIC_CACHE = 'public, max-age=30, s-maxage=60, stale-while-revalidate=300'

export function registerPublicContentRoutes(app: FastifyInstance, context: AppContext): void {
  const repository = new PublicContentRepository(context.pool)

  app.get('/health', async () => {
    await context.pool.query('SELECT 1')
    return { data: { status: 'ok' } }
  })

  app.get('/site', async (_request, reply) => {
    const site = await repository.site()
    if (!site) throw problems.notFound('Site settings')
    reply.header('Cache-Control', PUBLIC_CACHE)
    return { data: site }
  })

  app.get('/services/:slug', async (request, reply) => {
    const { slug } = parseInput(slugParams, request.params)
    const service = await repository.service(slug)
    if (!service) throw problems.notFound('Service')
    reply.header('Cache-Control', PUBLIC_CACHE)
    return { data: service }
  })

  app.get('/landing/:slug', async (request, reply) => {
    const { slug } = parseInput(slugParams, request.params)
    const page = await repository.landingPage(slug)
    if (!page) throw problems.notFound('Page')
    reply.header('Cache-Control', PUBLIC_CACHE)
    return { data: page }
  })

  app.get('/legal', async (_request, reply) => {
    reply.header('Cache-Control', PUBLIC_CACHE)
    return { data: await repository.legalIndex() }
  })

  app.get('/landing', async (_request, reply) => {
    reply.header('Cache-Control', PUBLIC_CACHE)
    return { data: await repository.landingIndex() }
  })

  app.get('/legal/:slug', async (request, reply) => {
    const { slug } = parseInput(slugParams, request.params)
    const page = await repository.legalPage(slug)
    if (!page) throw problems.notFound('Page')
    reply.header('Cache-Control', PUBLIC_CACHE)
    return { data: page }
  })
}
