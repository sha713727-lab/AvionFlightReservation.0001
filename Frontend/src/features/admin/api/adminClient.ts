'use client'

export type FieldIssue = { field: string; message: string }

export class AdminApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly issues: FieldIssue[] = [],
  ) {
    super(message)
  }
}

const TIMEOUT_MS = 10_000

/** Same-origin calls through the Next.js /api rewrite. The session cookie is HttpOnly; mutations send the CSRF header. */
export const UNAUTHORIZED_EVENT = 'avio:unauthorized'

/** Ask Next to drop the tagged public content cache so homepage updates show immediately. */
export async function bustPublicCache(): Promise<void> {
  try {
    await fetch('/api/revalidate', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5_000),
    })
  } catch {
    // Best-effort: the 60s ISR window still covers a missed bust.
  }
}

export async function adminFetch<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const body = await adminRequest<T>(path, init)
  return body.data as T
}

/** Like adminFetch but returns the whole envelope (used for paginated lists). */
export async function adminRequest<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<{ data?: T; page?: { nextCursor: string | null } }> {
  const method = init.method ?? 'GET'
  const response = await fetch(`/api/v1${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(method !== 'GET' ? { 'X-Avio-Csrf': '1' } : {}),
    },
    ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  })
  if (response.status === 204) {
    if (method !== 'GET') await bustPublicCache()
    return {}
  }
  const body = (await response.json().catch(() => null)) as { data?: T; page?: { nextCursor: string | null }; title?: string; errors?: FieldIssue[] } | null
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/admin/auth/login')) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    throw new AdminApiError(response.status, body?.title ?? 'Request failed', body?.errors ?? [])
  }
  if (method !== 'GET') await bustPublicCache()
  return body ?? {}
}

export function errorMessage(error: unknown): string {
  if (error instanceof AdminApiError) {
    return error.issues.length ? `${error.message} ${error.issues.map((i) => `${i.field}: ${i.message}`).join('; ')}` : error.message
  }
  return 'Connection problem. Please try again.'
}
