import { ShieldCheck } from '@/shared/ui/icons'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/features/home/ui/CtaBand'
import { FeesPanel } from '@/features/home/ui/FeesPanel'
import { CallbackDialog } from '@/features/leads/ui/CallbackDialog'
import { CallLink } from '@/features/leads/ui/CallLink'
import { RelatedServices, ServiceFaqs, ServiceIncluded, ServiceScenarios, ServiceSteps } from '@/features/services/ui/ServiceSections'
import { block, getService, getSite } from '@/shared/api/server'
import type { FeeItem, NeedOption } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { PageHero } from '@/shared/ui/PageHero'
import { SiteImage } from '@/shared/ui/SiteImage'

type Params = { params: Promise<{ slug: string }> }

const NEED: Record<string, string> = { flight: 'new-booking', points: 'points', change: 'change', refund: 'cancel', hotel: 'hotel' }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const service = await getService((await params).slug)
  if (!service) return {}
  return { title: service.metaTitle, description: service.metaDescription, alternates: { canonical: `/services/${service.slug}` } }
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params
  const [service, site] = await Promise.all([getService(slug), getSite()])
  if (!service) notFound()
  const needs = block<NeedOption>(site, 'lead-needs')?.items ?? []
  const fees = block<FeeItem>(site, 'fees')

  return (
    <>
      <PageHero title={service.title} subtitle={service.tagline} illustration={<ServiceIllustration name={service.illustration} />}>
        <CallLink settings={site.settings} placement={`service-${service.slug}`} size="lgWide" label={`Call ${site.settings.phoneDisplay}`} />
        <CallbackDialog settings={site.settings} needs={needs} defaultNeed={NEED[service.illustration] ?? ''} idPrefix={`service-${service.slug}`} />
      </PageHero>

      <section className="py-20 md:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <h2 className="text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight">Why travellers ask us about {service.title.toLowerCase()}</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-2">{service.overview || service.description}</p>
            <div className="mt-8 flex items-start gap-3 rounded-2xl bg-mist p-5 text-slate">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-royal" aria-hidden />
              <p>{site.settings.disclosureShort} <Link href="/service-fees" className="font-semibold text-royal hover:underline">How our fee works</Link></p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-gradient-to-br from-mist to-gold-soft">
            {service.imageUrl ? (
              <SiteImage src={service.imageUrl} alt={service.imageAlt ?? ''} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            ) : <div className="absolute inset-0 grid place-items-center"><div className="w-3/5"><ServiceIllustration name={service.illustration} /></div></div>}
          </Reveal>
        </div>
      </section>

      <ServiceIncluded service={service} />
      <ServiceSteps service={service} />
      <ServiceScenarios service={service} />
      {fees ? <FeesPanel block={fees} /> : null}
      <ServiceFaqs service={service} />
      <RelatedServices services={site.services.filter((item) => item.slug !== service.slug).slice(0, 3)} />
      <div className="pt-24"><CtaBand block={block(site, 'cta')} settings={site.settings} needs={needs} /></div>
    </>
  )
}
