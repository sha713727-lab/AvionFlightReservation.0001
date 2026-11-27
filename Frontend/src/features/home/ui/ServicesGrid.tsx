import { ArrowUpRight } from '@/shared/ui/icons'
import Link from 'next/link'
import type { ContentBlock, Service } from '@/shared/api/types'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'

type ServicesGridProps = { block: ContentBlock | null; services: Service[] }

export function ServicesGrid({ block, services }: ServicesGridProps) {
  return (
    <section aria-labelledby="services-title" className="bg-cloud py-24 md:py-32">
      <div className="container-page">
        {block ? <SectionHeading id="services-title" title={block.title} subtitle={block.subtitle} /> : <h2 id="services-title" className="sr-only">All services</h2>}
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <Reveal as="li" key={service.slug} delay={(index % 4) * 0.07}>
              <Link href={`/services/${service.slug}`}
                className="group flex h-full flex-col rounded-[1.5rem] border border-line bg-white p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-royal/30 hover:shadow-lift">
                <div className="mx-auto w-36 transition-transform duration-500 group-hover:scale-110">
                  <ServiceIllustration name={service.illustration} />
                </div>
                <h3 className="mt-4 text-xl">{service.title}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-slate">{service.tagline}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal">
                  Learn more <ArrowUpRight className="size-4" aria-hidden />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
        {block ? (
          <Reveal className="mt-10 text-center">
            <Link href="/services" className="group inline-flex items-center gap-2 font-semibold text-royal">
              View all services
              <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
