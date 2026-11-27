import Link from 'next/link'
import { CallLink } from '@/features/leads/ui/CallLink'
import { block, getSite } from '@/shared/api/server'
import type { NeedOption } from '@/shared/api/types'
import { Analytics } from '@/shared/layout/Analytics'
import { BrandMark } from '@/shared/layout/BrandMark'
import { MobileCallBar } from '@/features/siteChrome/ui/MobileCallBar'
import { SmoothScroll } from '@/shared/motion/SmoothScroll'

export const dynamic = 'force-dynamic'

/** Focused layout for Google Ads landing pages: no main menu, phone always visible. */
export default async function LandingLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite()
  const { settings } = site
  return (
    <>
      <SmoothScroll />
      <header className="absolute inset-x-0 top-0 z-40">
        <div className="container-page flex h-[4.75rem] items-center justify-between">
          <BrandMark name={settings.brandName} tone="dark" />
          <CallLink settings={settings} placement="landing-header" size="sm" className="max-sm:hidden" />
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="bg-ink pb-28 pt-10 text-sm text-white/55 md:pb-10">
        <div className="container-page space-y-4">
          <p className="leading-relaxed">{settings.disclosureFull}</p>
          <nav aria-label="Policies" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/service-fees" className="hover:text-white">Service fees</Link>
            <Link href="/refund-policy" className="hover:text-white">Refund policy</Link>
            <Link href="/privacy-policy" className="hover:text-white">Privacy</Link>
            <Link href="/terms-and-conditions" className="hover:text-white">Terms</Link>
            <Link href="/independent-service-disclosure" className="hover:text-white">Independent service disclosure</Link>
          </nav>
          <p>© {new Date().getFullYear()} {settings.legalEntityName ?? settings.brandName}</p>
        </div>
      </footer>
      <MobileCallBar settings={settings} needs={block<NeedOption>(site, 'lead-needs')?.items ?? []} />
      <Analytics googleAdsId={settings.googleAdsId} />
    </>
  )
}
