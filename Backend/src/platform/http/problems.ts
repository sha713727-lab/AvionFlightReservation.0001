export type FieldIssue = { field: string; message: string }

/** Application error rendered as RFC 9457 problem details. */
export class HttpProblem extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly issues: FieldIssue[] = [],
    readonly headers: Record<string, string> = {},
  ) {
    super(message)
  }
}

export const problems = {
  validation: (issues: FieldIssue[]) => new HttpProblem(422, 'validationFailed', 'Some fields need attention.', issues),
  unauthorized: () => new HttpProblem(401, 'unauthorized', 'Please sign in to continue.'),
  forbidden: () => new HttpProblem(403, 'forbidden', 'This request is not allowed.'),
  notFound: (what: string) => new HttpProblem(404, 'notFound', `${what} was not found.`),
  conflict: (code: string, message: string) => new HttpProblem(409, code, message),
  rateLimited: (retryAfterSeconds: number) =>
    new HttpProblem(429, 'rateLimited', 'Too many requests. Please try again shortly.', [], {
      'Retry-After': String(retryAfterSeconds),
    }),
  unavailable: () => new HttpProblem(503, 'serviceUnavailable', 'This service is temporarily unavailable.'),
}
