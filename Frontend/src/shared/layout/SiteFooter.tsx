import { Clock, Mail, MapPin, Phone } from '@/shared/ui/icons'
import Link from 'next/link'
import type { Service, SiteSettings } from '@/shared/api/types'
import { BrandMark } from './BrandMark'

type SiteFooterProps = { settings: SiteSettings; services: Service[]; legal: { slug: string; title: string }[] }

export function SiteFooter({ settings, services, legal }: SiteFooterProps) {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-ink pb-28 pt-20 text-white/70 md:pb-12">
      <div className="container-page grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <BrandMark name={settings.brandName} tone="dark" />
          <p className="mt-5 max-w-sm leading-relaxed">{settings.disclosureShort}</p>
          {settings.licenceNumber ? <p className="mt-3 text-sm text-white/50">Licence: {settings.licenceNumber}</p> : null}
        </div>
        <nav aria-label="Services">
          <h2 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-white">Services</h2>
          <ul className="mt-5 space-y-3">
            {services.slice(0, 6).map((service) => (
              <li key={service.slug}><Link href={`/services/${service.slug}`} className="hover:text-white">{service.title}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Legal">
          <h2 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-white">Policies</h2>
          <ul className="mt-5 space-y-3">
            {legal.map((page) => (
              <li key={page.slug}><Link href={`/${page.slug}`} className="hover:text-white">{page.title}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-white">Contact</h2>
          <ul className="mt-5 space-y-4">
            <li className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden /><a href={`tel:${settings.phoneE164}`} className="hover:text-white">{settings.phoneDisplay}</a></li>
            <li className="flex gap-3"><Mail className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden /><a href={`mailto:${settings.email}`} className="break-all hover:text-white">{settings.email}</a></li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden /><span>{settings.supportHours}</span></li>
            <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden /><span>{settings.mailingAddress}</span></li>
          </ul>
        </div>
      </div>
      <div className="container-page mt-14 border-t border-white/10 pt-8 text-sm leading-relaxed text-white/50">
        <p>{settings.disclosureFull}</p>
        <p className="mt-4">© {year} {settings.legalEntityName ?? settings.brandName}. All rights reserved.</p>
      </div>
    </footer>
  )
}
