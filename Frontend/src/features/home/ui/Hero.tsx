import { CallbackDialog, CallLink } from '@/features/leads'
import { CheckCircle2 } from '@/shared/ui/icons'
import type { ContentBlock, HeroItem, NeedOption, SiteSettings } from '@/shared/api/types'
import { HeroScene } from '@/shared/illustrations/HeroScene'
import { Reveal } from '@/shared/motion/Reveal'
import { SplitHeadline } from '@/shared/motion/SplitHeadline'
import { SiteImage } from '@/shared/ui/SiteImage'

type HeroProps = { block: ContentBlock<HeroItem>; settings: SiteSettings; needs: NeedOption[] }

/** Centered hero: 2-line heading, text, phone CTA, then the animated panorama. Background image/video come from admin. */
export function Hero({ block, settings, needs }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-ink pt-32 text-center text-white md:pt-40">
      {block.videoUrl ? (
        <video className="absolute inset-0 h-full w-full object-cover opacity-35" src={block.videoUrl} autoPlay muted loop playsInline aria-hidden />
      ) : block.imageUrl ? (
        <SiteImage src={block.imageUrl} alt="" fill priority sizes="100vw" className="object-cover opacity-[0.35]" />
      ) : null}
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_10%,rgb(30_91_216/0.55),transparent_70%),linear-gradient(180deg,rgb(11_27_58/0.35),#0b1b3a_80%)]" />
      <div className="bg-grid absolute inset-0 opacity-35 [mask-image:radial-gradient(60%_55%_at_50%_25%,#000,transparent)]" />

      <div className="container-page relative flex flex-col items-center">
        <SplitHeadline text={block.title} className="mx-auto max-w-[18ch] text-[clamp(2.6rem,6vw,5rem)] leading-[1.04] text-white md:max-w-[21ch]" />
        {block.subtitle ? (
          <Reveal immediate delay={0.3}><p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75 md:text-xl">{block.subtitle}</p></Reveal>
        ) : null}
        <Reveal immediate delay={0.45} className="mt-9 flex flex-col items-center gap-3">
          <CallLink settings={settings} placement="hero" size="xl" label={`Call ${settings.phoneDisplay}`} />
          <CallbackDialog settings={settings} needs={needs} idPrefix="hero" />
        </Reveal>
        <Reveal immediate delay={0.6}>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3">
            {block.items.map((item) => (
              <li key={item.label} className="flex items-center gap-2 text-sm font-medium text-white/80">
                <CheckCircle2 className="size-5 text-gold" aria-hidden />{item.label}
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="relative mt-10 w-full max-w-6xl md:mt-12">
          <HeroScene />
        </div>
      </div>
      {/* Soft dissolve into the next section on mobile so the handoff isn’t a hard card edge */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent via-white/55 to-white md:hidden" />
    </section>
  )
}
