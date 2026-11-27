import { CheckCircle2 } from '@/shared/ui/icons'
import { CallLink } from '@/features/leads'
import type { ContentBlock, LabelItem, SiteSettings } from '@/shared/api/types'
import { MiniIcon } from '@/shared/illustrations/MiniIcons'
import { Reveal } from '@/shared/motion/Reveal'

export function BeforeYouCall({ block, settings }: { block: ContentBlock<LabelItem>; settings: SiteSettings }) {
  return (
    <section aria-labelledby="before-title" className="py-24 md:py-28">
      <div className="container-page">
        <div className="mx-auto max-w-4xl rounded-[2rem] bg-gradient-to-br from-mist via-white to-gold-soft/70 p-8 text-center md:p-12">
          <Reveal className="mx-auto grid size-24 place-items-center rounded-3xl bg-white shadow-soft"><MiniIcon name="checklist" className="size-16" /></Reveal>
          <Reveal><h2 id="before-title" className="mt-6 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight">{block.title}</h2></Reveal>
          {block.subtitle ? <Reveal><p className="mx-auto mt-3 max-w-xl text-slate">{block.subtitle}</p></Reveal> : null}
          <ul className="mx-auto mt-8 grid max-w-2xl gap-3 text-left sm:grid-cols-2">
            {block.items.map((item, index) => (
              <Reveal as="li" key={item.label} delay={index * 0.08} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 font-medium shadow-soft">
                <CheckCircle2 className="size-5 shrink-0 text-mint" aria-hidden />{item.label}
              </Reveal>
            ))}
          </ul>
          <CallLink settings={settings} placement="before-you-call" variant="primary" size="lg" className="mt-8" label={`Ready? Call ${settings.phoneDisplay}`} />
        </div>
      </div>
    </section>
  )
}
