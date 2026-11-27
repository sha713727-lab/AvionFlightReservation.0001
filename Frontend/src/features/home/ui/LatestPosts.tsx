import { ArrowRight } from '@/shared/ui/icons'
import Link from 'next/link'
import { PostCardView } from '@/features/blog'
import type { ContentBlock, PostCard } from '@/shared/api/types'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'

export function LatestPosts({ block, posts }: { block: ContentBlock | null; posts: PostCard[] }) {
  if (!posts.length) return null
  return (
    <section aria-labelledby="latest-posts-title" className="py-24 md:py-28">
      <div className="container-page">
        <SectionHeading id="latest-posts-title" title={block?.title ?? 'Travel guides'} subtitle={block?.subtitle} />
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {posts.map((post, index) => <Reveal as="li" key={post.slug} delay={index * 0.08}><PostCardView post={post} /></Reveal>)}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/blog" className="group inline-flex items-center gap-2 font-semibold text-royal">
            Read all guides<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  )
}
