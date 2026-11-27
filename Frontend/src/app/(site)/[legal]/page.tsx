import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLegalPage } from '@/shared/api/server'
import { MiniIcon } from '@/shared/illustrations/MiniIcons'
import { PageHero } from '@/shared/ui/PageHero'
import { RichText } from '@/shared/ui/RichText'

type Params = { params: Promise<{ legal: string }> }

const SLUG = /^[a-z0-9-]{2,80}$/

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { legal } = await params
  if (!SLUG.test(legal)) return {}
  const page = await getLegalPage(legal)
  return page ? { title: page.title, description: page.metaDescription, alternates: { canonical: `/${page.slug}` } } : {}
}

export default async function LegalPage({ params }: Params) {
  const { legal } = await params
  if (!SLUG.test(legal)) notFound()
  const page = await getLegalPage(legal)
  if (!page) notFound()
  const updated = new Intl.DateTimeFormat('en-CA', { dateStyle: 'long' }).format(new Date(page.updatedAt))
  return (
    <>
      <PageHero title={page.title} subtitle={page.summary} illustration={<div className="mx-auto grid size-28 place-items-center rounded-[2rem] bg-white"><MiniIcon name="document" className="size-20" /></div>} />
      <section className="py-16 md:py-20">
        <div className="container-page max-w-3xl">
          <p className="text-sm font-medium text-mute">Last updated {updated}</p>
          <RichText source={page.body} />
        </div>
      </section>
    </>
  )
}
