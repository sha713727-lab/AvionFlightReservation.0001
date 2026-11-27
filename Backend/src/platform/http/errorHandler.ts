import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { HttpProblem } from './problems.js'

type ProblemBody = {
  type: string
  title: string
  status: number
  code: string
  requestId: string
  errors?: { field: string; message: string }[]
}

function send(reply: FastifyReply, request: FastifyRequest, body: Omit<ProblemBody, 'requestId' | 'type'>): FastifyReply {
  return reply
    .code(body.status)
    .type('application/problem+json')
    .send({ type: 'about:blank', requestId: request.id, ...body })
}

/** Converts every error into problem details. Internals are logged, never returned. */
export function errorHandler(error: FastifyError | HttpProblem, request: FastifyRequest, reply: FastifyReply): FastifyReply {
  if (error instanceof HttpProblem) {
    for (const [name, value] of Object.entries(error.headers)) reply.header(name, value)
    const body = { title: error.message, status: error.status, code: error.code }
    return send(reply, request, error.issues.length ? { ...body, errors: error.issues } : body)
  }

  const status = typeof error.statusCode === 'number' ? error.statusCode : 500
  if (status === 413) return send(reply, request, { title: 'Request is too large.', status, code: 'payloadTooLarge' })
  if (status >= 400 && status < 500) {
    request.log.warn({ err: error }, 'Client error')
    return send(reply, request, { title: 'The request could not be processed.', status, code: 'badRequest' })
  }

  request.log.error({ err: error }, 'Unhandled error')
  return send(reply, request, { title: 'Something went wrong on our side.', status: 500, code: 'internalError' })
}
