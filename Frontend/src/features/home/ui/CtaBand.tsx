import { CallbackDialog, CallLink } from '@/features/leads'
import type { ContentBlock, NeedOption, SiteSettings } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'

type CtaBandProps = { block: ContentBlock | null; settings: SiteSettings; needs: NeedOption[] }

/** Closing call to action: the phone number is the main element, callback is a quiet secondary link. */
export function CtaBand({ block, settings, needs }: CtaBandProps) {
  if (!block) return null
  return (
    <section aria-labelledby="cta-title" className="pb-24 md:pb-28">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-16 text-center text-white md:px-14 md:py-20">
          <div className="absolute -left-24 bottom-0 size-80 rounded-full bg-royal/40 blur-3xl" aria-hidden />
          <div className="absolute -right-10 -top-24 size-72 rounded-full bg-gold/20 blur-3xl" aria-hidden />
          <div className="absolute left-6 top-6 hidden w-28 opacity-90 md:block"><ServiceIllustration name="flight" /></div>
          <div className="absolute bottom-6 right-6 hidden w-28 opacity-90 md:block"><ServiceIllustration name="senior" /></div>
          <Reveal className="relative mx-auto max-w-2xl">
            <h2 id="cta-title" className="text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.06] text-white">{block.title}</h2>
            {block.subtitle ? <p className="mx-auto mt-4 max-w-xl text-lg text-white/70">{block.subtitle}</p> : null}
            <a href={`tel:${settings.phoneE164}`} className="mt-8 block font-display text-[clamp(2.2rem,6vw,4rem)] font-semibold tracking-tight text-gold hover:text-white">
              {settings.phoneDisplay}
            </a>
            <div className="mt-6 flex flex-col items-center gap-2">
              <CallLink settings={settings} placement="cta-band" size="lgWide" label="Call now" />
              <CallbackDialog settings={settings} needs={needs} idPrefix="cta" />
            </div>
            <p className="mt-4 text-sm text-white/50">{settings.supportHours}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
