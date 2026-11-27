import type { ReactNode } from 'react'
import { Reveal } from '@/shared/motion/Reveal'
import { SplitHeadline } from '@/shared/motion/SplitHeadline'

type PageHeroProps = {
  title: string
  subtitle?: string | null | undefined
  /** CTA row under the text. */
  children?: ReactNode
  /** Animated illustration placed under the CTA. */
  illustration?: ReactNode
}

/** Centered inner-page hero: heading, text, CTA, then the illustration. */
export function PageHero({ title, subtitle, children, illustration }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-ink pb-16 pt-36 text-center text-white md:pt-44">
      <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,rgb(30_91_216/0.6),transparent_70%)]" aria-hidden />
      <div className="bg-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(55%_60%_at_50%_20%,#000,transparent)]" aria-hidden />
      <div className="container-page relative flex flex-col items-center">
        <SplitHeadline text={title} className="mx-auto max-w-4xl text-[clamp(2.3rem,4.8vw,3.9rem)] leading-[1.06] text-white" />
        {subtitle ? <Reveal immediate delay={0.25}><p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{subtitle}</p></Reveal> : null}
        {children ? <Reveal immediate delay={0.4} className="mt-8 flex flex-col items-center gap-3">{children}</Reveal> : null}
        {illustration ? <Reveal immediate delay={0.5} className="mt-10 w-full max-w-[15rem]">{illustration}</Reveal> : null}
      </div>
    </section>
  )
}
