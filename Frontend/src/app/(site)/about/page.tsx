import type { Metadata } from 'next'
import { CtaBand } from '@/features/home/ui/CtaBand'
import { IconCards } from '@/features/home/ui/IconCards'
import { ProcessTimeline } from '@/features/home/ui/ProcessTimeline'
import { CallLink } from '@/features/leads/ui/CallLink'
import { block, getSite } from '@/shared/api/server'
import type { NeedOption, ProcessItem, TrustItem } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { PageHero } from '@/shared/ui/PageHero'
import { SiteImage } from '@/shared/ui/SiteImage'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'AvionFlightReservation is an independent travel assistance service built around real specialists.',
  alternates: { canonical: '/about' },
}

export default async function AboutPage() {
  const site = await getSite()
  const about = block(site, 'about')
  const promises = block<TrustItem>(site, 'promises')
  const process = block<ProcessItem>(site, 'process')
  return (
    <>
      <PageHero title={about?.title ?? 'About us'} subtitle={about?.subtitle} illustration={<ServiceIllustration name="senior" />}>
        <CallLink settings={site.settings} placement="about-hero" size="lg" label={`Call ${site.settings.phoneDisplay}`} />
      </PageHero>
      {about?.body ? (
        <section className="py-20 md:py-24">
          <div className="container-page grid items-center gap-12 lg:grid-cols-2">
            {about.imageUrl ? (
              <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[2rem]">
                <SiteImage src={about.imageUrl} alt={about.imageAlt ?? ''} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
              </Reveal>
            ) : <div className="mx-auto w-64"><ServiceIllustration name="planning" /></div>}
            <Reveal delay={0.1}><p className="text-xl leading-relaxed text-ink-2">{about.body}</p></Reveal>
          </div>
        </section>
      ) : null}
      {promises ? <IconCards id="about-promises" block={promises} tone="tinted" /> : null}
      {process ? <ProcessTimeline block={process} /> : null}
      <div className="pt-24"><CtaBand block={block(site, 'cta')} settings={site.settings} needs={block<NeedOption>(site, 'lead-needs')?.items ?? []} /></div>
    </>
  )
}
