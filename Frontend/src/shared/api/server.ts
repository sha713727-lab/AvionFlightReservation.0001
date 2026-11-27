import 'server-only'
import { cache } from 'react'
import type { ContentBlock, LandingPage, LegalPage, Post, PostList, ServiceDetail, SiteData } from './types'

const API = process.env.API_INTERNAL_URL
if (!API) throw new Error('API_INTERNAL_URL is required')

const REVALIDATE_SECONDS = 60
const TIMEOUT_MS = 5_000

class ApiUnavailableError extends Error {}

/** Server-side GET against the Fastify API with a deadline. 404 → null, anything else unexpected → error boundary. */
async function getJson<T>(path: string): Promise<T | null> {
  let response: Response
  try {
    response = await fetch(`${API}/api/v1${path}`, {
      next: { revalidate: REVALIDATE_SECONDS, tags: ['content'] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    throw new ApiUnavailableError(`API ${path} unreachable: ${error instanceof Error ? error.message : 'network error'}`)
  }
  if (response.status === 404) return null
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) {
    throw new ApiUnavailableError(`API ${path} responded ${response.status}`)
  }
  const body = (await response.json()) as { data: T }
  return body.data
}

export const getSite = cache(async (): Promise<SiteData> => {
  const site = await getJson<SiteData>('/site')
  if (!site) throw new ApiUnavailableError('Site content is missing')
  return site
})

export const getService = cache(async (slug: string): Promise<ServiceDetail | null> => {
  const service = await getJson<ServiceDetail>(`/services/${slug}`)
  // Detail lists are optional in older API responses; never let a missing list break the page.
  return service && { ...service, steps: service.steps ?? [], scenarios: service.scenarios ?? [], faqs: service.faqs ?? [] }
})
export const getLandingPage = cache((slug: string) => getJson<LandingPage>(`/landing/${slug}`))
export const getLegalPage = cache((slug: string) => getJson<LegalPage>(`/legal/${slug}`))
export const getLegalIndex = cache(async () => (await getJson<{ slug: string; title: string }[]>('/legal')) ?? [])

export const getPost = cache((slug: string) => getJson<Post>(`/posts/${slug}`))

/** The posts list keeps its envelope (categories + page cursor), so it is fetched without unwrapping `data`. */
export async function getPosts(params: { category?: string; q?: string; cursor?: string }): Promise<PostList> {
  const query = new URLSearchParams({ limit: '12' })
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value)
  const response = await fetch(`${API}/api/v1/posts?${query}`, {
    next: { revalidate: REVALIDATE_SECONDS, tags: ['content'] },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new ApiUnavailableError(`API /posts responded ${response.status}`)
  return (await response.json()) as PostList
}

/** Typed access to a content block; returns null when the admin disabled it. */
export function block<TItem>(site: SiteData, key: string): ContentBlock<TItem> | null {
  return (site.blocks[key] as ContentBlock<TItem> | undefined) ?? null
}
