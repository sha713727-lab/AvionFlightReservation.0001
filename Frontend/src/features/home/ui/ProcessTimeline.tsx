import type { ContentBlock, ProcessItem } from '@/shared/api/types'
import { MiniIcon, type MiniIconName } from '@/shared/illustrations/MiniIcons'
import { RevealGroup } from '@/shared/motion/RevealGroup'
import { SectionHeading } from '@/shared/ui/SectionHeading'

const STEP_ICONS: MiniIconName[] = ['phone', 'document', 'compare', 'check', 'star', 'globe']

/** Four steps on a dark band; the progress line draws and the steps rise in when the section comes into view. */
export function ProcessTimeline({ block }: { block: ContentBlock<ProcessItem> }) {

  return (
    <section id="how-it-works" aria-labelledby="process-title" className="relative scroll-mt-20 overflow-hidden bg-ink py-24 text-white md:py-32">
      <div className="absolute -right-40 -top-40 size-[34rem] rounded-full bg-royal/30 blur-3xl" aria-hidden />
      <div className="container-page relative">
        <SectionHeading id="process-title" title={block.title} subtitle={block.subtitle} tone="dark" />
        <RevealGroup className="pt-track relative mt-16" rootMargin="0px 0px -20% 0px">
          <div className="absolute left-[12.5%] right-[12.5%] top-10 hidden h-px bg-white/15 md:block" aria-hidden>
            <div className="pt-line h-full origin-left bg-gradient-to-r from-gold via-sky to-royal" />
          </div>
          <ol className="grid gap-10 md:grid-cols-4 md:gap-8">
            {block.items.map((step, index) => (
              <li key={step.title} className="pt-step group relative text-center" style={{ transitionDelay: `${index * 0.12}s` }}>
                <span className="relative mx-auto grid size-20 place-items-center rounded-3xl border border-white/15 bg-white">
                  <MiniIcon name={STEP_ICONS[index] ?? 'check'} />
                  <span className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full bg-gold font-display text-sm font-semibold text-ink">{index + 1}</span>
                </span>
                <h3 className="mt-6 text-xl text-white">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-white/65">{step.text}</p>
              </li>
            ))}
          </ol>
        </RevealGroup>
      </div>
    </section>
  )
}
