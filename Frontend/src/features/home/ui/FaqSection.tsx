import type { ContentBlock, Faq } from '@/shared/api/types'
import { FaqList } from '@/shared/ui/FaqList'
import { SectionHeading } from '@/shared/ui/SectionHeading'

export function FaqSection({ block, faqs }: { block: ContentBlock | null; faqs: Faq[] }) {
  if (!faqs.length) return null
  return (
    <section aria-labelledby="faq-title" className="py-24 md:py-32">
      <div className="container-page">
        {block ? <SectionHeading id="faq-title" title={block.title} subtitle={block.subtitle} /> : null}
        <FaqList group="home-faq" items={faqs} />
      </div>
    </section>
  )
}
