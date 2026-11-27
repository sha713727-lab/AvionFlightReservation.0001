'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { Check, Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/shared/lib/cn'
import { errorMessage } from '../api/adminClient'
import { listMedia, type MediaItem } from '../api/mediaClient'
import { MediaThumb } from './MediaThumb'
import { MediaUploadButton } from './MediaUploadButton'

type Props = {
  kind: 'image' | 'video'
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (item: MediaItem) => void
}

/** Choose a file from the media library, or upload a new one and use it straight away. */
export function MediaPickerDialog({ kind, open, onOpenChange, onSelect }: Props) {
  const [items, setItems] = useState<MediaItem[] | null>(null)

  useEffect(() => {
    if (!open) return
    listMedia(kind).then(setItems).catch((e: unknown) => { toast.error(errorMessage(e)); setItems([]) })
  }, [open, kind])

  const choose = (item: MediaItem) => { onSelect(item); setItems(null); onOpenChange(false) }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) setItems(null); onOpenChange(next) }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-ink/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[90] flex max-h-[85dvh] w-[min(56rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-[1.75rem] bg-white shadow-lift">
          <div className="flex items-center justify-between gap-4 border-b border-line p-5 md:px-7">
            <div>
              <Dialog.Title className="text-xl">Choose {kind === 'image' ? 'an image' : 'a video'}</Dialog.Title>
              <Dialog.Description className="text-sm text-slate">Pick from your library or upload a new file.</Dialog.Description>
            </div>
            <div className="flex items-center gap-2">
              <MediaUploadButton kind={kind} onUploaded={choose} label={`Upload ${kind}`} />
              <Dialog.Close className="grid size-10 place-items-center rounded-full text-slate hover:bg-mist" aria-label="Close"><X className="size-5" aria-hidden /></Dialog.Close>
            </div>
          </div>
          <div className="overflow-y-auto p-5 md:p-7">
            {items === null ? <Loader2 className="mx-auto size-7 animate-spin text-royal" aria-label="Loading" />
              : items.length === 0 ? <p className="py-10 text-center text-slate">No {kind}s yet. Upload one to get started.</p> : (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {items.map((item) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => choose(item)}
                        className={cn('group relative block aspect-square w-full overflow-hidden rounded-2xl border border-line bg-cloud text-left focus-visible:ring-2 focus-visible:ring-royal')}>
                        <MediaThumb item={item} />
                        <span className="absolute inset-0 grid place-items-center bg-royal/0 transition-colors group-hover:bg-royal/40">
                          <Check className="size-8 text-white opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                        </span>
                        <span className="sr-only">Use {item.fileName}</span>
                      </button>
                      <p className="mt-1.5 truncate text-xs text-slate">{item.fileName}</p>
                    </li>
                  ))}
                </ul>
              )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
