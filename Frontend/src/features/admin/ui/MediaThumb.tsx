import { Film } from 'lucide-react'
import type { MediaItem } from '../api/mediaClient'

/** Square preview for a library item. Plain <img>/<video> keeps admin previews out of the image optimizer. */
export function MediaThumb({ item }: { item: Pick<MediaItem, 'kind' | 'url' | 'alt'> }) {
  if (item.kind === 'video') {
    return (
      <div className="relative size-full bg-ink">
        <video src={item.url} muted playsInline preload="metadata" className="size-full object-cover" />
        <Film className="absolute left-2 top-2 size-5 text-white drop-shadow" aria-hidden />
      </div>
    )
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={item.url} alt={item.alt ?? ''} loading="lazy" className="size-full object-cover" />
}
