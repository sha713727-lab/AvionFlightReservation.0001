'use client'

import { Loader2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/shared/lib/cn'
import { errorMessage } from '../api/adminClient'
import { ACCEPT, type MediaItem, uploadMedia } from '../api/mediaClient'

type Props = { kind?: 'image' | 'video'; onUploaded: (item: MediaItem) => void; className?: string; label?: string }

/** Hidden file input behind a button. Uploads one file at a time and reports the stored media row. */
export function MediaUploadButton({ kind, onUploaded, className, label = 'Upload' }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState(false)
  const accept = kind ? ACCEPT[kind] : `${ACCEPT.image},${ACCEPT.video}`

  async function handle(files: FileList | null) {
    const file = files?.[0]
    if (!file || pending) return
    setPending(true)
    try {
      const item = await uploadMedia(file)
      toast.success(`${file.name} uploaded`)
      onUploaded(item)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setPending(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <>
      <input ref={input} type="file" accept={accept} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void handle(e.target.files)} />
      <button type="button" disabled={pending} onClick={() => input.current?.click()}
        className={cn('inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-royal px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-royal-2 disabled:opacity-60', className)}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Upload className="size-4" aria-hidden />}
        {pending ? 'Uploading…' : label}
      </button>
    </>
  )
}
