'use client'

import { AdminApiError, adminFetch, bustPublicCache, UNAUTHORIZED_EVENT } from './adminClient'

export type MediaItem = {
  id: string
  kind: 'image' | 'video'
  url: string
  fileName: string
  mimeType: string
  sizeBytes: number
  width: number | null
  height: number | null
  alt: string | null
  createdAt: string
}

export const ACCEPT = { image: 'image/jpeg,image/png,image/webp,image/avif,image/gif', video: 'video/mp4,video/webm' } as const

export const listMedia = (kind?: 'image' | 'video') => adminFetch<MediaItem[]>(`/admin/media${kind ? `?kind=${kind}` : ''}`)
export const updateMediaAlt = (id: string, alt: string) => adminFetch<MediaItem>(`/admin/media/${id}`, { method: 'PUT', body: { alt } })
export const deleteMedia = (id: string) => adminFetch(`/admin/media/${id}`, { method: 'DELETE' })

/** Multipart upload; the server re-encodes images to WebP and sniffs videos, so the browser type is only a hint. */
export async function uploadMedia(file: File, alt?: string): Promise<MediaItem> {
  const form = new FormData()
  if (alt) form.append('alt', alt)
  form.append('file', file)
  const response = await fetch('/api/v1/admin/media', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { Accept: 'application/json', 'X-Avio-Csrf': '1' },
    body: form,
    signal: AbortSignal.timeout(120_000),
  })
  const body = (await response.json().catch(() => null)) as { data?: MediaItem; title?: string; detail?: string } | null
  if (!response.ok || !body?.data) {
    if (response.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    throw new AdminApiError(response.status, body?.detail ?? body?.title ?? 'Upload failed')
  }
  await bustPublicCache()
  return body.data
}

export const formatBytes = (bytes: number) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)
