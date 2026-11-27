import { CheckCircle2 } from '@/shared/ui/icons'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BeforeYouCall } from '@/features/home/ui/BeforeYouCall'
import { ComparisonTable } from '@/features/home/ui/ComparisonTable'
import { CtaBand } from '@/features/home/ui/CtaBand'
import { FaqSection } from '@/features/home/ui/FaqSection'
import { FeesPanel } from '@/features/home/ui/FeesPanel'
import { IconCards } from '@/features/home/ui/IconCards'
import { ProcessTimeline } from '@/features/home/ui/ProcessTimeline'
import { ReviewsSection } from '@/features/home/ui/SocialProof'
import { CallbackDialog } from '@/features/leads/ui/CallbackDialog'
import { CallLink } from '@/features/leads/ui/CallLink'
import { block, getLandingPage, getSite } from '@/shared/api/server'
import type { ComparisonItem, FeeItem, LabelItem, NeedOption, ProcessItem, TrustItem } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { SplitHeadline } from '@/shared/motion/SplitHeadline'

type Params = { params: Promise<{ slug: string }> }

const NEED: Record<string, string> = { points: 'points', flight: 'new-booking', change: 'change', refund: 'cancel', hotel: 'hotel' }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const page = await getLandingPage((await params).slug)
  if (!page) return {}
  return { title: page.metaTitle, description: page.metaDescription, alternates: { canonical: `/help/${page.slug}` } }
}

/** Google Ads landing page: centered, phone-first, no main menu. */
export default async function LandingPage({ params }: Params) {
  const { slug } = await params
  const [page, site] = await Promise.all([getLandingPage(slug), getSite()])
  if (!page) notFound()
  const { settings } = site
  const needs = block<NeedOption>(site, 'lead-needs')?.items ?? []
  const promises = block<TrustItem>(site, 'promises')
  const process = block<ProcessItem>(site, 'process')
  const fees = block<FeeItem>(site, 'fees')
  const comparison = block<ComparisonItem>(site, 'comparison')
  const beforeYouCall = block<LabelItem>(site, 'before-you-call')

  return (
    <>
      <section className="relative overflow-hidden bg-ink pb-20 pt-32 text-center text-white md:pt-36">
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_10%,rgb(30_91_216/0.6),transparent_70%)]" aria-hidden />
        <div className="container-page relative flex flex-col items-center">
          <SplitHeadline text={page.headline} className="mx-auto max-w-4xl text-[clamp(2.3rem,5vw,4rem)] leading-[1.05] text-white" />
          <Reveal delay={0.3}><p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{page.subheadline}</p></Reveal>
          <Reveal delay={0.4} className="mt-9 flex flex-col items-center gap-3">
            <CallLink settings={settings} placement={`landing-${page.slug}`} size="xl" label={`Call ${settings.phoneDisplay}`} />
            <CallbackDialog settings={settings} needs={needs} defaultNeed={NEED[page.illustration] ?? ''} idPrefix={`landing-${page.slug}`} label={`Prefer a callback? ${page.ctaLabel}`} />
          </Reveal>
          <Reveal delay={0.5}>
            <ul className="mx-auto mt-8 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
              {page.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 rounded-2xl bg-white/5 px-4 py-3 font-medium text-white/85"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />{bullet}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.6} className="mt-10 w-56"><ServiceIllustration name={page.illustration} /></Reveal>
        </div>
      </section>
      {promises ? <IconCards id="landing-promises" block={promises} /> : null}
      {process ? <ProcessTimeline block={process} /> : null}
      {comparison ? <ComparisonTable block={comparison} /> : null}
      {fees ? <FeesPanel block={fees} /> : null}
      <ReviewsSection block={block(site, 'reviews-intro')} reviews={site.reviews} />
      {beforeYouCall ? <BeforeYouCall block={beforeYouCall} settings={settings} /> : null}
      <FaqSection block={block(site, 'faq-intro')} faqs={site.faqs} />
      <CtaBand block={block(site, 'cta')} settings={settings} needs={needs} />
    </>
  )
}
