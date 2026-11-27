import { MapPin } from '@/shared/ui/icons'
import type { ContentBlock, LabelItem } from '@/shared/api/types'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { type MapBounds } from '@/shared/illustrations/worldMap/dottedMap'
import { LazyWorldMap } from '@/shared/illustrations/worldMap/LazyWorldMap'
import type { MapRoute } from '@/shared/illustrations/worldMap/WorldMap'

const TORONTO = { lat: 43.65, lng: -79.38, label: 'Toronto', side: 'tl' as const }
const ROUTES: MapRoute[] = [
  { start: TORONTO, end: { lat: 49.28, lng: -123.12, label: 'Vancouver' } },
  { start: TORONTO, end: { lat: 34.05, lng: -118.24, label: 'Los Angeles' } },
  { start: TORONTO, end: { lat: 21.16, lng: -86.85, label: 'Cancún' } },
  { start: TORONTO, end: { lat: 18.58, lng: -68.37, label: 'Punta Cana' } },
  { start: TORONTO, end: { lat: 51.5, lng: -0.13, label: 'London', side: 'tl' } },
  { start: TORONTO, end: { lat: 48.86, lng: 2.35, label: 'Paris', side: 'br' } },
  { start: TORONTO, end: { lat: 38.72, lng: -9.14, label: 'Lisbon', side: 'bl' } },
  { start: { lat: 40.71, lng: -74.01, label: 'New York', side: 'br' }, end: { lat: 41.9, lng: 12.5, label: 'Rome', side: 'br' } },
]
const BOUNDS: MapBounds = { west: -135, east: 28, north: 66, south: 8 }
const GRID = { step: 2.2, radius: 0.62 }

export function CoverageMap({ block }: { block: ContentBlock<LabelItem> }) {
  return (
    <section aria-labelledby="coverage-title" className="relative overflow-hidden bg-ink py-24 text-white md:py-28">
      <div className="absolute left-1/2 top-0 size-[40rem] -translate-x-1/2 rounded-full bg-royal/25 blur-3xl" aria-hidden />
      <div className="container-page relative">
        <SectionHeading id="coverage-title" title={block.title} subtitle={block.subtitle} tone="dark" />
        <Reveal className="mx-auto mt-12 max-w-6xl overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_8%,#000_92%,transparent)]">
          {/* On phones the map keeps a readable size and shows its centre (Toronto to the Atlantic). */}
          <LazyWorldMap dots={ROUTES} bounds={BOUNDS} grid={GRID} lineColor="#e7b04f" dotColor="rgb(156 192 255 / 0.32)" className="relative left-1/2 min-w-[50rem] -translate-x-[46%] md:min-w-0 md:-translate-x-1/2" />
        </Reveal>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3">
          {block.items.map((item) => (
            <li key={item.label} className="flex items-center gap-2 font-semibold text-white/85"><MapPin className="size-5 text-gold" aria-hidden />{item.label}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
