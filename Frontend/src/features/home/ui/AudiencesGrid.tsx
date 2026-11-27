import type { AudienceItem, ContentBlock } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'

export function AudiencesGrid({ block }: { block: ContentBlock<AudienceItem> }) {
  return (
    <section aria-labelledby="audiences-title" className="py-24 md:py-28">
      <div className="container-page">
        <SectionHeading id="audiences-title" title={block.title} subtitle={block.subtitle} />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {block.items.map((item, index) => (
            <Reveal as="li" key={item.title} delay={index * 0.07}
              className="group rounded-[1.5rem] border border-line bg-white p-6 text-center transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lift">
              <div className="mx-auto w-28"><ServiceIllustration name={item.illustration} /></div>
              <h3 className="mt-4 text-lg">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate">{item.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
