import { ArrowRight, Check } from '@/shared/ui/icons'
import Link from 'next/link'
import type { ContentBlock, PathItem } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import { PathsObserver } from './PathsObserver'

/** Scroll story: the sticky illustration follows whichever path card is in the middle of the viewport (server-rendered; see PathsObserver). */
export function PathsStory({ block }: { block: ContentBlock<PathItem> }) {
  if (!block.items.length) return null

  return (
    <section aria-labelledby="paths-title" data-active="0" className="paths-story py-24 md:py-32">
      <PathsObserver />
      <div className="container-page">
        <SectionHeading id="paths-title" title={block.title} subtitle={block.subtitle} />
        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="hidden lg:block">
            <div className="sticky top-28 overflow-hidden rounded-[2rem] bg-gradient-to-br from-mist via-white to-gold-soft/60 p-12">
              <div className="bg-grid absolute inset-0 opacity-60" />
              {block.items.map((item, index) => (
                <div key={item.title} data-ill={index} className="paths-ill relative mx-auto w-[78%]">
                  <ServiceIllustration name={item.illustration} />
                </div>
              ))}
              <div className="relative mt-6 flex justify-center gap-2" aria-hidden>
                {block.items.map((item, index) => (
                  <span key={item.title} data-dot={index} className="paths-dot h-1.5 w-4 rounded-full bg-line transition-all duration-300" />
                ))}
              </div>
            </div>
          </div>
          <ol className="flex flex-col gap-6 lg:gap-[22vh] lg:py-[8vh]">
            {block.items.map((item, index) => (
              <li key={item.title} data-path={index}
                className="paths-card rounded-[1.75rem] border border-line bg-white p-8 transition-[border-color,box-shadow,opacity] duration-500 md:p-10">
                <div className="mb-5 w-24 lg:hidden"><ServiceIllustration name={item.illustration} /></div>
                <span className="font-display text-sm font-semibold text-gold-ink">0{index + 1}</span>
                <h3 className="mt-2 text-[1.75rem] leading-tight">{item.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-slate">{item.text}</p>
                <ul className="mt-6 space-y-2.5">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-center gap-3 font-medium">
                      <span className="grid size-6 place-items-center rounded-full bg-mint-soft text-mint"><Check className="size-4" aria-hidden /></span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link href={item.href} className="group mt-8 inline-flex items-center gap-2 font-semibold text-royal">
                  {item.ctaLabel}
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
