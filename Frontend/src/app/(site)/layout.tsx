import type { Metadata } from 'next'
import { block, getLegalIndex, getSite } from '@/shared/api/server'
import type { NeedOption } from '@/shared/api/types'
import { Analytics } from '@/shared/layout/Analytics'
import { MobileCallBar } from '@/features/siteChrome/ui/MobileCallBar'
import { SiteFooter } from '@/shared/layout/SiteFooter'
import { SiteHeader } from '@/features/siteChrome/ui/SiteHeader'
import { StickyCallBar } from '@/features/siteChrome/ui/StickyCallBar'
import { SmoothScroll } from '@/shared/motion/SmoothScroll'

/** CMS content comes from the API at request time — never prerender during `next build`. */
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSite()
  return {
    title: { default: settings.seoTitle, template: `%s | ${settings.brandName}` },
    description: settings.seoDescription,
    openGraph: { siteName: settings.brandName, type: 'website', images: ['/images/sky-hero.webp'] },
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, legal] = await Promise.all([getSite(), getLegalIndex()])
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-royal focus:px-5 focus:py-3 focus:text-white">
        Skip to content
      </a>
      <SmoothScroll />
      <SiteHeader settings={site.settings} />
      <main id="main">{children}</main>
      <SiteFooter settings={site.settings} services={site.services} legal={legal} />
      <MobileCallBar settings={site.settings} needs={block<NeedOption>(site, 'lead-needs')?.items ?? []} />
      <StickyCallBar settings={site.settings} />
      <Analytics googleAdsId={site.settings.googleAdsId} />
    </>
  )
}
