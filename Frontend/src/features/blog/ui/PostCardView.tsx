import { ArrowUpRight, Clock } from '@/shared/ui/icons'
import Link from 'next/link'
import type { PostCard } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { SiteImage } from '@/shared/ui/SiteImage'

const formatDate = (iso: string) => new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium' }).format(new Date(iso))

export function PostCardView({ post }: { post: PostCard }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden bg-mist">
        {post.coverUrl ? (
          <SiteImage src={post.coverUrl} alt={post.coverAlt ?? ''} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-mist to-gold-soft/60"><div className="w-40"><ServiceIllustration name={post.illustration} /></div></div>}
        {post.coverUrl ? <div className="absolute bottom-3 right-3 w-16 rounded-2xl bg-white/90 p-1 shadow-soft backdrop-blur"><ServiceIllustration name={post.illustration} /></div> : null}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm font-semibold text-royal">{post.category}</p>
        <h3 className="mt-2 text-xl leading-snug">{post.title}</h3>
        <p className="mt-2 flex-1 text-slate">{post.excerpt}</p>
        <div className="mt-5 flex items-center justify-between text-sm text-mute">
          <span className="flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{post.readingMinutes} min read · {formatDate(post.publishedAt)}</span>
          <ArrowUpRight className="size-5 text-royal transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </div>
      </div>
    </Link>
  )
}
