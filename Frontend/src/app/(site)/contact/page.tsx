import { Clock, Mail, MapPin, Phone } from '@/shared/ui/icons'
import type { Metadata } from 'next'
import { LazyCallbackForm } from '@/features/leads'
import { CallLink } from '@/features/leads/ui/CallLink'
import { block, getSite } from '@/shared/api/server'
import type { NeedOption } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { PageHero } from '@/shared/ui/PageHero'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Call AvionFlightReservation or request a callback from a travel specialist.',
  alternates: { canonical: '/contact' },
}

export default async function ContactPage() {
  const site = await getSite()
  const { settings } = site
  const rows = [
    { icon: Phone, label: 'Phone', value: settings.phoneDisplay, href: `tel:${settings.phoneE164}` },
    { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
    { icon: Clock, label: 'Hours', value: settings.supportHours, href: null },
    { icon: MapPin, label: 'Mailing address', value: settings.mailingAddress, href: null },
  ]
  return (
    <>
      <PageHero title="Talk to a travel specialist" subtitle="The fastest way to get help is a phone call. Prefer us to call you? Use the form below." illustration={<ServiceIllustration name="senior" />}>
        <CallLink settings={settings} placement="contact-hero" size="lgWide" label={`Call ${settings.phoneDisplay}`} />
      </PageHero>
      <section className="py-20 md:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <ul className="space-y-4">
              {rows.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex gap-4 rounded-2xl border border-line p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mist text-royal"><Icon className="size-5" aria-hidden /></span>
                  <span>
                    <span className="block text-sm font-semibold text-mute">{label}</span>
                    {href ? <a href={href} className="break-all font-semibold text-ink hover:text-royal">{value}</a> : <span className="font-medium text-ink">{value}</span>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-mute">{settings.disclosureShort}</p>
          </Reveal>
          <div id="request" className="scroll-mt-28"><Reveal delay={0.1} className="card p-6 md:p-10">
            <h2 className="text-2xl">Prefer a callback?</h2>
            <p className="mt-1 text-slate">Tell us a little about your trip. Never share passwords or one-time codes.</p>
            <div className="mt-6">
              <LazyCallbackForm settings={settings} needs={block<NeedOption>(site, 'lead-needs')?.items ?? []} showMessage idPrefix="contact" />
            </div>
          </Reveal></div>
        </div>
      </section>
    </>
  )
}
