import { ExternalLink, Star } from '@/shared/ui/icons'
import type { ContentBlock, Partner, Review, StatItem } from '@/shared/api/types'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { SiteImage } from '@/shared/ui/SiteImage'

/** Real numbers entered in admin. Hidden while empty: nothing is invented. */
export function StatsStrip({ block }: { block: ContentBlock<StatItem> | null }) {
  if (!block?.items.length) return null
  return (
    <section aria-label={block.title} className="py-16">
      <ul className="container-page grid gap-6 text-center sm:grid-cols-2 lg:grid-cols-4">
        {block.items.map((stat, index) => (
          <Reveal as="li" key={stat.label} delay={index * 0.08}>
            <p className="font-display text-5xl font-semibold text-royal">{stat.value}</p>
            <p className="mt-2 text-slate">{stat.label}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

/** Approved, genuine reviews only. Hidden while none exist. */
export function ReviewsSection({ block, reviews }: { block: ContentBlock | null; reviews: Review[] }) {
  if (!reviews.length) return null
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
  return (
    <section aria-labelledby="reviews-title" className="bg-cloud py-24 md:py-28">
      <div className="container-page">
        <SectionHeading id="reviews-title" title={block?.title ?? 'What travellers say'} subtitle={block?.subtitle} />
        <Reveal className="mt-6 flex items-center justify-center gap-3">
          <span className="flex text-gold" aria-hidden>{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-6 fill-current" />)}</span>
          <span className="font-semibold">{average.toFixed(1)} average from {reviews.length} review{reviews.length === 1 ? '' : 's'}</span>
        </Reveal>
        <ul className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4">
          {reviews.map((review, index) => (
            <Reveal as="li" key={review.id} delay={(index % 3) * 0.08} className="card w-[min(24rem,85vw)] shrink-0 snap-start p-7">
              <div className="flex gap-1 text-gold" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: review.rating }, (_, i) => <Star key={i} className="size-5 fill-current" aria-hidden />)}
              </div>
              <p className="mt-4 leading-relaxed text-ink-2">“{review.body}”</p>
              <p className="mt-5 font-semibold">{review.authorName}{review.location ? <span className="font-normal text-mute"> · {review.location}</span> : null}</p>
              {review.tripType ? <p className="text-sm text-slate">{review.tripType}</p> : null}
              {review.sourceUrl ? (
                <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-royal">
                  {review.sourceName ?? 'View source'}<ExternalLink className="size-3.5" aria-hidden />
                </a>
              ) : null}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Logos of real partners and memberships added in admin. Hidden while empty. */
export function PartnersStrip({ block, partners }: { block: ContentBlock | null; partners: Partner[] }) {
  if (!partners.length) return null
  const loop = [...partners, ...partners]
  return (
    <section aria-labelledby="partners-title" className="py-16">
      <h2 id="partners-title" className="text-center text-xl text-slate">{block?.title ?? 'Who we work with'}</h2>
      <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="flex w-max animate-[marquee_30s_linear_infinite] items-center gap-14 hover:[animation-play-state:paused]">
          {loop.map((partner, index) => (
            <li key={`${partner.id}-${index}`} aria-hidden={index >= partners.length}>
              <a href={partner.website ?? undefined} target="_blank" rel="noopener noreferrer" className="block opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0">
                <SiteImage src={partner.logoUrl} alt={partner.name} width={140} height={56} className="h-12 w-auto object-contain" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
