import type { Metadata } from 'next'
import { AudiencesGrid } from '@/features/home/ui/AudiencesGrid'
import { CtaBand } from '@/features/home/ui/CtaBand'
import { ServicesGrid } from '@/features/home/ui/ServicesGrid'
import { CallbackDialog } from '@/features/leads/ui/CallbackDialog'
import { CallLink } from '@/features/leads/ui/CallLink'
import { block, getSite } from '@/shared/api/server'
import type { AudienceItem, NeedOption } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { PageHero } from '@/shared/ui/PageHero'

export const metadata: Metadata = {
  title: 'Travel Assistance Services',
  description: 'Flights, points, changes, cancellations, hotels, seats, baggage and trip planning with a real specialist.',
  alternates: { canonical: '/services' },
}

export default async function ServicesPage() {
  const site = await getSite()
  const intro = block(site, 'services-intro')
  const audiences = block<AudienceItem>(site, 'audiences')
  const needs = block<NeedOption>(site, 'lead-needs')?.items ?? []
  return (
    <>
      <PageHero title={intro?.title ?? 'Services'} subtitle={intro?.subtitle} illustration={<ServiceIllustration name="planning" />}>
        <CallLink settings={site.settings} placement="services-hero" size="lg" label={`Call ${site.settings.phoneDisplay}`} />
        <CallbackDialog settings={site.settings} needs={needs} idPrefix="services-hero" />
      </PageHero>
      <ServicesGrid block={null} services={site.services} />
      {audiences ? <AudiencesGrid block={audiences} /> : null}
      <CtaBand block={block(site, 'cta')} settings={site.settings} needs={needs} />
    </>
  )
}
