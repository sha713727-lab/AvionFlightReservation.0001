import { MapPin } from '@/shared/ui/icons'
import type { ContentBlock, Destination } from '@/shared/api/types'
import { cn } from '@/shared/lib/cn'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { SiteImage } from '@/shared/ui/SiteImage'

const SPANS = ['lg:col-span-2 lg:row-span-2']

export function DestinationsMosaic({ block, destinations }: { block: ContentBlock | null; destinations: Destination[] }) {
  if (!destinations.length) return null
  return (
    <section aria-labelledby="destinations-title" className="bg-cloud py-24 md:py-32">
      <div className="container-page">
        {block ? <SectionHeading id="destinations-title" title={block.title} subtitle={block.subtitle} /> : null}
        <ul className="mt-14 grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination, index) => (
            <Reveal as="li" key={destination.id} delay={(index % 3) * 0.08}
              className={cn('group relative overflow-hidden rounded-[1.5rem]', SPANS[index] ?? '')}>
              <SiteImage src={destination.imageUrl} alt={destination.imageAlt} fill sizes="(min-width:1024px) 66vw, (min-width:640px) 50vw, 100vw"
                className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="flex items-center gap-1.5 text-sm text-white/80"><MapPin className="size-4 text-gold" aria-hidden />{destination.region}</p>
                <h3 className="mt-1.5 text-2xl text-white">{destination.title}</h3>
                <p className="mt-1 max-w-xs text-sm text-white/75">{destination.blurb}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
