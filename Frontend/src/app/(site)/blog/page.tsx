import { Search } from '@/shared/ui/icons'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PostCardView } from '@/features/blog/ui/PostCardView'
import { CtaBand } from '@/features/home/ui/CtaBand'
import { CallLink } from '@/features/leads/ui/CallLink'
import { block, getPosts, getSite } from '@/shared/api/server'
import type { NeedOption } from '@/shared/api/types'
import { cn } from '@/shared/lib/cn'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { PageHero } from '@/shared/ui/PageHero'

export const metadata: Metadata = {
  title: 'Travel Guides',
  description: 'Plain-English guides to travel points, fares, flight changes, refunds, baggage and hotels.',
  alternates: { canonical: '/blog' },
}

type SearchParams = { searchParams: Promise<{ category?: string; q?: string; cursor?: string }> }

export default async function BlogPage({ searchParams }: SearchParams) {
  const params = await searchParams
  const category = params.category?.slice(0, 40)
  const q = params.q?.slice(0, 80)
  const [site, posts] = await Promise.all([getSite(), getPosts({ ...(category ? { category } : {}), ...(q ? { q } : {}), ...(params.cursor ? { cursor: params.cursor } : {}) })])
  const intro = block(site, 'blog-intro')
  const hrefFor = (value?: string) => (value ? `/blog?category=${encodeURIComponent(value)}` : '/blog')

  return (
    <>
      <PageHero title={intro?.title ?? 'Travel guides'} subtitle={intro?.subtitle} illustration={<ServiceIllustration name="planning" />}>
        <CallLink settings={site.settings} placement="blog-hero" size="lg" label={`Questions? Call ${site.settings.phoneDisplay}`} />
      </PageHero>
      <section className="py-16 md:py-20" aria-labelledby="guides-list-title">
        <div className="container-page">
          <h2 id="guides-list-title" className="sr-only">All travel guides</h2>
          <div className="flex flex-col items-center gap-5">
            <form action="/blog" className="relative w-full max-w-md" role="search">
              <label htmlFor="blog-search" className="sr-only">Search guides</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-mute" aria-hidden />
              <input id="blog-search" type="search" name="q" defaultValue={q ?? ''} placeholder="Search guides" className="h-12 w-full rounded-2xl border border-line bg-white pl-12 pr-4 outline-none focus:border-royal focus:ring-4 focus:ring-royal/15" />
            </form>
            <nav aria-label="Categories" className="flex flex-wrap justify-center gap-2">
              {[{ category: '', count: 0 }, ...posts.categories].map((item) => {
                const active = (item.category || undefined) === category
                return (
                  <Link key={item.category || 'all'} href={hrefFor(item.category || undefined)} aria-current={active ? 'page' : undefined}
                    className={cn('rounded-xl border px-4 py-2 text-sm font-semibold transition-colors', active ? 'border-royal bg-royal text-white' : 'border-line bg-white text-slate hover:text-ink')}>
                    {item.category || 'All guides'}{item.count ? ` (${item.count})` : ''}
                  </Link>
                )
              })}
            </nav>
          </div>
          {posts.data.length ? (
            <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.data.map((post, index) => <Reveal as="li" key={post.slug} delay={(index % 3) * 0.07}><PostCardView post={post} /></Reveal>)}
            </ul>
          ) : (
            <div className="mx-auto mt-14 max-w-sm text-center">
              <div className="mx-auto w-36"><ServiceIllustration name="planning" /></div>
              <p className="mt-4 text-slate">No guides match that search yet.</p>
            </div>
          )}
          {posts.page.nextCursor ? (
            <div className="mt-10 text-center">
              <Link href={`/blog?${new URLSearchParams({ ...(category ? { category } : {}), ...(q ? { q } : {}), cursor: posts.page.nextCursor })}`} className="font-semibold text-royal hover:underline">More guides →</Link>
            </div>
          ) : null}
        </div>
      </section>
      <CtaBand block={block(site, 'cta')} settings={site.settings} needs={block<NeedOption>(site, 'lead-needs')?.items ?? []} />
    </>
  )
}
