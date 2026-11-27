'use client'

import { ImageIcon, Video, X } from 'lucide-react'
import { useState } from 'react'
import { MediaPickerDialog } from './MediaPickerDialog'
import { MediaThumb } from './MediaThumb'

type Props = {
  id: string
  label: string
  kind: 'image' | 'video'
  value: string | null
  onChange: (url: string | null, alt?: string | null) => void
  error?: string | undefined
  help?: string | undefined
}

/** Image/video field: preview, choose from library, upload, or clear. The URL stays editable for site-relative paths. */
export function MediaField({ id, label, kind, value, onChange, error, help }: Props) {
  const [open, setOpen] = useState(false)
  const Icon = kind === 'image' ? ImageIcon : Video
  return (
    <div className="md:col-span-2">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">{label}</label>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-cloud p-4 sm:flex-row sm:items-center">
        <div className="grid aspect-video w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white sm:w-48">
          {value ? <MediaThumb item={{ kind, url: value, alt: '' }} /> : <Icon className="size-8 text-mute" aria-hidden />}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <input id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} placeholder={help ?? (kind === 'image' ? '/media/…webp' : '/media/…mp4')}
            aria-invalid={error ? true : undefined}
            className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-royal" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setOpen(true)} className="rounded-full bg-royal px-4 py-2 text-sm font-semibold text-white hover:bg-royal-2">
              {value ? `Replace ${kind}` : `Choose ${kind}`}
            </button>
            {value ? (
              <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-slate hover:text-danger">
                <X className="size-4" aria-hidden />Remove
              </button>
            ) : null}
          </div>
          {error ? <p className="text-sm font-medium text-danger">{error}</p> : null}
        </div>
      </div>
      <MediaPickerDialog kind={kind} open={open} onOpenChange={setOpen} onSelect={(item) => onChange(item.url, item.alt)} />
    </div>
  )
}
