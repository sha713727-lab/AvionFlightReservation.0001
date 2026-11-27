'use client'

import { Copy, Loader2, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/shared/lib/cn'
import { errorMessage } from '../api/adminClient'
import { deleteMedia, formatBytes, listMedia, type MediaItem, updateMediaAlt } from '../api/mediaClient'
import { AdminPageTitle } from './AdminShell'
import { MediaThumb } from './MediaThumb'
import { MediaUploadButton } from './MediaUploadButton'

const FILTERS = [{ value: undefined, label: 'All' }, { value: 'image', label: 'Images' }, { value: 'video', label: 'Videos' }] as const

/** Every uploaded image and video. Files picked here are used by sections, services, destinations, partners and posts. */
export function MediaLibrary() {
  const [kind, setKind] = useState<'image' | 'video' | undefined>(undefined)
  const [items, setItems] = useState<MediaItem[] | null>(null)

  const load = useCallback(() => { listMedia(kind).then(setItems).catch((e: unknown) => toast.error(errorMessage(e))) }, [kind])
  useEffect(load, [load])

  async function saveAlt(item: MediaItem, alt: string) {
    if ((item.alt ?? '') === alt.trim()) return
    try {
      const saved = await updateMediaAlt(item.id, alt.trim())
      setItems((list) => list?.map((row) => (row.id === saved.id ? saved : row)) ?? null)
      toast.success('Description saved')
    } catch (error) { toast.error(errorMessage(error)) }
  }

  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete ${item.fileName}? Pages still using it will show an empty space. This cannot be undone.`)) return
    try {
      await deleteMedia(item.id)
      setItems((list) => list?.filter((row) => row.id !== item.id) ?? null)
      toast.success('Deleted')
    } catch (error) { toast.error(errorMessage(error)) }
  }

  async function copy(url: string) {
    await navigator.clipboard.writeText(url).then(() => toast.success('Path copied'), () => toast.error('Copy failed'))
  }

  return (
    <div>
      <AdminPageTitle title="Media library" description="Upload photos and videos once, then choose them anywhere in the admin. Images are converted to fast WebP automatically."
        action={<MediaUploadButton onUploaded={() => load()} label="Upload image or video" />} />
      <div role="tablist" aria-label="Filter" className="mb-6 flex gap-2">
        {FILTERS.map((filter) => (
          <button key={filter.label} role="tab" type="button" aria-selected={kind === filter.value} onClick={() => setKind(filter.value)}
            className={cn('rounded-full px-4 py-2 text-sm font-semibold', kind === filter.value ? 'bg-ink text-white' : 'bg-white text-slate hover:text-ink')}>{filter.label}</button>
        ))}
      </div>
      {items === null ? <Loader2 className="size-7 animate-spin text-royal" aria-label="Loading" />
        : items.length === 0 ? <div className="card p-10 text-center text-slate">Nothing uploaded yet.</div> : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <li key={item.id} className="card overflow-hidden">
                <div className="aspect-video bg-cloud"><MediaThumb item={item} /></div>
                <div className="space-y-3 p-4">
                  <div>
                    <p className="truncate text-sm font-semibold" title={item.fileName}>{item.fileName}</p>
                    <p className="text-xs text-mute">{item.kind === 'image' && item.width ? `${item.width}×${item.height} · ` : ''}{formatBytes(item.sizeBytes)}</p>
                  </div>
                  <label className="block text-xs font-semibold text-slate" htmlFor={`alt-${item.id}`}>Description (alt text)</label>
                  <input id={`alt-${item.id}`} defaultValue={item.alt ?? ''} onBlur={(e) => void saveAlt(item, e.target.value)} maxLength={200}
                    className="w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-royal" />
                  <div className="flex items-center justify-between">
                    <button type="button" onClick={() => void copy(item.url)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal"><Copy className="size-4" aria-hidden />Copy path</button>
                    <button type="button" aria-label={`Delete ${item.fileName}`} onClick={() => void remove(item)} className="grid size-9 place-items-center rounded-xl text-slate hover:bg-danger/10 hover:text-danger"><Trash2 className="size-4" aria-hidden /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
    </div>
  )
}
