import { ArrowLeft, Clock, Phone } from '@/shared/ui/icons'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PostCardView } from '@/features/blog/ui/PostCardView'
import { CallbackDialog } from '@/features/leads/ui/CallbackDialog'
import { CallLink } from '@/features/leads/ui/CallLink'
import { block, getPost, getSite } from '@/shared/api/server'
import type { NeedOption } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { JsonLd } from '@/shared/seo/JsonLd'
import { extractHeadings, RichText } from '@/shared/ui/RichText'
import { SiteImage } from '@/shared/ui/SiteImage'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  return {
    title: post.metaTitle,
    description: post.metaDescription,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: 'article', publishedTime: post.publishedAt, ...(post.coverUrl ? { images: [post.coverUrl] } : {}) },
  }
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params
  const [post, site] = await Promise.all([getPost(slug), getSite()])
  if (!post) notFound()
  const headings = extractHeadings(post.body)
  const date = new Intl.DateTimeFormat('en-CA', { dateStyle: 'long' }).format(new Date(post.publishedAt))
  const needs = block<NeedOption>(site, 'lead-needs')?.items ?? []

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.excerpt, datePublished: post.publishedAt, dateModified: post.updatedAt, author: { '@type': 'Organization', name: post.authorName }, ...(post.coverUrl ? { image: post.coverUrl } : {}) }} />
      <section className="relative overflow-hidden bg-ink pb-14 pt-36 text-center text-white md:pt-44">
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,rgb(30_91_216/0.55),transparent_70%)]" aria-hidden />
        <div className="container-page relative mx-auto max-w-4xl">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 hover:text-white"><ArrowLeft className="size-4" aria-hidden />All guides</Link>
          <p className="mt-6 text-sm font-semibold text-sky">{post.category}</p>
          <h1 className="mt-3 text-[clamp(2.1rem,4.6vw,3.6rem)] leading-[1.08] text-white">{post.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/75">{post.excerpt}</p>
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-white/60"><Clock className="size-4" aria-hidden />{post.readingMinutes} min read · {date} · {post.authorName}</p>
        </div>
      </section>
      {post.coverUrl ? (
        <div className="container-page -mt-2 max-w-5xl pt-10">
          <Reveal className="relative aspect-[21/9] overflow-hidden rounded-[2rem]">
            <SiteImage src={post.coverUrl} alt={post.coverAlt ?? ''} fill priority sizes="(min-width:1024px) 1024px, 100vw" className="object-cover" />
          </Reveal>
        </div>
      ) : null}
      <section className="py-14 md:py-16">
        <div className="container-page grid max-w-6xl gap-12 lg:grid-cols-[16rem_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            {headings.length ? (
              <nav aria-label="On this page" className="rounded-2xl border border-line p-5">
                <p className="text-sm font-bold text-ink">On this page</p>
                <ol className="mt-3 space-y-2 text-sm">{headings.map((h) => <li key={h.id}><a href={`#${h.id}`} className="text-slate hover:text-royal">{h.text}</a></li>)}</ol>
              </nav>
            ) : null}
            <div className="mt-5 rounded-2xl bg-ink p-5 text-center text-white">
              <div className="mx-auto w-20"><ServiceIllustration name="senior" /></div>
              <p className="mt-3 font-semibold">Rather talk it through?</p>
              <a href={`tel:${site.settings.phoneE164}`} className="mt-2 flex items-center justify-center gap-2 font-display text-lg font-semibold text-gold"><Phone className="size-4" aria-hidden />{site.settings.phoneDisplay}</a>
            </div>
          </aside>
          <article className="max-w-3xl">
            <RichText source={post.body} />
            <div className="mt-12 rounded-[1.75rem] bg-gradient-to-br from-mist to-gold-soft p-8 text-center">
              <div className="mx-auto w-24"><ServiceIllustration name={post.illustration} /></div>
              <h2 className="mt-4 text-2xl">Want a specialist to check your options?</h2>
              <p className="mt-2 text-slate">Call now. We quote our assistance fee before any paid work.</p>
              <div className="mt-6 flex flex-col items-center gap-2">
                <CallLink settings={site.settings} placement={`blog-${post.slug}`} variant="primary" size="lg" label={`Call ${site.settings.phoneDisplay}`} />
                <CallbackDialog settings={site.settings} needs={needs} tone="light" idPrefix={`blog-${post.slug}`} />
              </div>
            </div>
          </article>
        </div>
      </section>
      {post.related.length ? (
        <section className="bg-cloud py-20" aria-labelledby="related-posts">
          <div className="container-page">
            <h2 id="related-posts" className="text-center text-3xl">Keep reading</h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">{post.related.map((item) => <li key={item.slug}><PostCardView post={item} /></li>)}</ul>
          </div>
        </section>
      ) : null}
    </>
  )
}
