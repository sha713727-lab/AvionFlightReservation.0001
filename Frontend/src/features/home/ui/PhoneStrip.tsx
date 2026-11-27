import { CallbackDialog, CallLink } from '@/features/leads'
import type { ContentBlock, LabelItem, NeedOption, SiteSettings } from '@/shared/api/types'
import { MiniIcon } from '@/shared/illustrations/MiniIcons'
import { Reveal } from '@/shared/motion/Reveal'

type PhoneStripProps = { block: ContentBlock<LabelItem>; settings: SiteSettings; needs: NeedOption[] }

/** Big phone CTA under the hero. Flat + seamless on mobile; lifted card on desktop. */
export function PhoneStrip({ block, settings, needs }: PhoneStripProps) {
  return (
    <section aria-labelledby="phone-strip-title" className="relative z-10 bg-white pt-2 md:-mt-16 md:bg-transparent md:pt-0">
      <div className="container-page">
        <Reveal className="flex flex-col items-center gap-6 px-1 py-8 text-center md:flex-row md:rounded-3xl md:border md:border-line md:bg-white md:p-8 md:text-left md:shadow-lift">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-mist md:size-20 md:rounded-3xl">
            <MiniIcon name="headset" className="size-12 md:size-14" />
          </span>
          <div className="flex-1">
            <h2 id="phone-strip-title" className="text-2xl md:text-[1.7rem]">{block.title}</h2>
            {block.subtitle ? <p className="mt-1 text-slate">{block.subtitle}</p> : null}
            <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold text-royal md:justify-start">
              {block.items.map((item) => <li key={item.label}>{item.label}</li>)}
            </ul>
          </div>
          <div className="flex w-full flex-col items-center gap-1 md:w-auto">
            <a href={`tel:${settings.phoneE164}`} className="font-display text-3xl font-semibold tracking-tight text-ink hover:text-royal md:text-4xl">{settings.phoneDisplay}</a>
            <CallLink settings={settings} placement="phone-strip" variant="primary" size="lg" label="Call now" className="mt-2 w-full" />
            <CallbackDialog settings={settings} needs={needs} tone="light" idPrefix="strip" label="or request a callback" />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
