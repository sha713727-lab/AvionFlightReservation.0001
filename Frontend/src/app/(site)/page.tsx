import { AudiencesGrid } from '@/features/home/ui/AudiencesGrid'
import { BeforeYouCall } from '@/features/home/ui/BeforeYouCall'
import { CashVsPoints } from '@/features/home/ui/CashVsPoints'
import { ComparisonTable } from '@/features/home/ui/ComparisonTable'
import { CoverageMap } from '@/features/home/ui/CoverageMap'
import { CtaBand } from '@/features/home/ui/CtaBand'
import { DestinationsMosaic } from '@/features/home/ui/DestinationsMosaic'
import { FaqSection } from '@/features/home/ui/FaqSection'
import { FeesPanel } from '@/features/home/ui/FeesPanel'
import { Hero } from '@/features/home/ui/Hero'
import { IconCards } from '@/features/home/ui/IconCards'
import { LatestPosts } from '@/features/home/ui/LatestPosts'
import { PathsStory } from '@/features/home/ui/PathsStory'
import { PhoneStrip } from '@/features/home/ui/PhoneStrip'
import { ProcessTimeline } from '@/features/home/ui/ProcessTimeline'
import { ServicesGrid } from '@/features/home/ui/ServicesGrid'
import { PartnersStrip, ReviewsSection, StatsStrip } from '@/features/home/ui/SocialProof'
import { block, getSite } from '@/shared/api/server'
import type {
  AudienceItem, CashPointsItem, ComparisonItem, FeeItem, HeroItem, LabelItem, NeedOption, PathItem, ProcessItem, StatItem, TrustItem,
} from '@/shared/api/types'
import { JsonLd } from '@/shared/seo/JsonLd'

export default async function HomePage() {
  const site = await getSite()
  const { settings } = site
  const needs = block<NeedOption>(site, 'lead-needs')?.items ?? []
  const hero = block<HeroItem>(site, 'hero')
  const phoneStrip = block<LabelItem>(site, 'phone-strip')
  const trust = block<TrustItem>(site, 'trust')
  const audiences = block<AudienceItem>(site, 'audiences')
  const paths = block<PathItem>(site, 'paths')
  const cashVsPoints = block<CashPointsItem>(site, 'cash-vs-points')
  const process = block<ProcessItem>(site, 'process')
  const comparison = block<ComparisonItem>(site, 'comparison')
  const fees = block<FeeItem>(site, 'fees')
  const promises = block<TrustItem>(site, 'promises')
  const coverage = block<LabelItem>(site, 'coverage')
  const beforeYouCall = block<LabelItem>(site, 'before-you-call')

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'TravelAgency', name: settings.brandName, telephone: settings.phoneE164, email: settings.email, description: settings.seoDescription, areaServed: ['CA', 'US'] }} />
      {hero ? <Hero block={hero} settings={settings} needs={needs} /> : null}
      {phoneStrip ? <PhoneStrip block={phoneStrip} settings={settings} needs={needs} /> : null}
      {trust ? <IconCards id="trust-title" block={trust} /> : null}
      <ServicesGrid block={block(site, 'services-intro')} services={site.services} />
      {audiences ? <AudiencesGrid block={audiences} /> : null}
      {paths ? <PathsStory block={paths} /> : null}
      {cashVsPoints ? <CashVsPoints block={cashVsPoints} settings={settings} /> : null}
      {process ? <ProcessTimeline block={process} /> : null}
      {comparison ? <ComparisonTable block={comparison} /> : null}
      {fees ? <FeesPanel block={fees} /> : null}
      {promises ? <IconCards id="promises-title" block={promises} tone="tinted" /> : null}
      {coverage ? <CoverageMap block={coverage} /> : null}
      <DestinationsMosaic block={block(site, 'destinations-intro')} destinations={site.destinations} />
      <StatsStrip block={block<StatItem>(site, 'stats')} />
      <ReviewsSection block={block(site, 'reviews-intro')} reviews={site.reviews} />
      <PartnersStrip block={block(site, 'partners-intro')} partners={site.partners} />
      {beforeYouCall ? <BeforeYouCall block={beforeYouCall} settings={settings} /> : null}
      <LatestPosts block={block(site, 'blog-intro')} posts={site.latestPosts} />
      <FaqSection block={block(site, 'faq-intro')} faqs={site.faqs} />
      <CtaBand block={block(site, 'cta')} settings={settings} needs={needs} />
    </>
  )
}
