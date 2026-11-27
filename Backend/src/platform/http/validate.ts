import type { z } from 'zod'
import { problems } from './problems.js'

/** Parses untrusted input with a Zod schema; throws a 422 problem listing every invalid field. */
export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input)
  if (!result.success) {
    throw problems.validation(
      result.error.issues.map((issue) => ({ field: issue.path.join('.') || 'body', message: issue.message })),
    )
  }
  return result.data
}
