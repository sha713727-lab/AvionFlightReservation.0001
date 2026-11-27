import { Check } from '@/shared/ui/icons'
import Link from 'next/link'
import type { Service, ServiceDetail } from '@/shared/api/types'
import { MiniIcon, type MiniIconName } from '@/shared/illustrations/MiniIcons'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { Reveal } from '@/shared/motion/Reveal'
import { FaqList } from '@/shared/ui/FaqList'
import { SectionHeading } from '@/shared/ui/SectionHeading'

const STEP_ICONS: MiniIconName[] = ['phone', 'document', 'compare', 'check']
const SCENARIO_ICONS: MiniIconName[] = ['globe', 'star', 'clock', 'shield']

export function ServiceIncluded({ service }: { service: ServiceDetail }) {
  return (
    <section className="bg-cloud py-20 md:py-24" aria-labelledby="included-title">
      <div className="container-page">
        <SectionHeading id="included-title" title="What is included" subtitle={service.audience || undefined} />
        <ul className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2">
          {service.features.map((feature, index) => (
            <Reveal as="li" key={feature} delay={index * 0.06} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 font-medium">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint-soft text-mint"><Check className="size-5" aria-hidden /></span>
              {feature}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function ServiceSteps({ service }: { service: ServiceDetail }) {
  if (!service.steps.length) return null
  return (
    <section className="py-20 md:py-24" aria-labelledby="steps-title">
      <div className="container-page">
        <SectionHeading id="steps-title" title={`How ${service.title.toLowerCase()} works`} subtitle="Clear steps, and you decide before any paid work." />
        <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {service.steps.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 0.08} className="group card p-6 text-center">
              <span className="relative mx-auto grid size-20 place-items-center rounded-3xl bg-mist">
                <MiniIcon name={STEP_ICONS[index] ?? 'check'} />
                <span className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full bg-gold font-display text-sm font-semibold">{index + 1}</span>
              </span>
              <h3 className="mt-5 text-lg">{step.title}</h3>
              <p className="mt-2 text-slate">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function ServiceScenarios({ service }: { service: ServiceDetail }) {
  if (!service.scenarios.length) return null
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-white md:py-24" aria-labelledby="scenarios-title">
      <div className="absolute -right-32 -top-32 size-96 rounded-full bg-royal/30 blur-3xl" aria-hidden />
      <div className="container-page relative">
        <SectionHeading id="scenarios-title" title="Situations we help with" tone="dark" />
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {service.scenarios.map((scenario, index) => (
            <Reveal as="li" key={scenario.title} delay={index * 0.08} className="group rounded-[1.5rem] border border-white/10 bg-white/5 p-7 text-center backdrop-blur">
              <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-white"><MiniIcon name={SCENARIO_ICONS[index] ?? 'star'} /></span>
              <h3 className="mt-5 text-xl text-white">{scenario.title}</h3>
              <p className="mt-2 text-white/70">{scenario.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function ServiceFaqs({ service }: { service: ServiceDetail }) {
  if (!service.faqs.length) return null
  return (
    <section className="py-20 md:py-24" aria-labelledby="service-faq-title">
      <div className="container-page">
        <SectionHeading id="service-faq-title" title="Questions about this service" />
        <FaqList group={`service-faq`} items={service.faqs} />
      </div>
    </section>
  )
}

export function RelatedServices({ services }: { services: Service[] }) {
  return (
    <section className="bg-cloud py-20" aria-labelledby="related-title">
      <div className="container-page">
        <SectionHeading id="related-title" title="Related services" />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {services.map((item) => (
            <li key={item.slug}>
              <Link href={`/services/${item.slug}`} className="group flex items-center gap-5 rounded-[1.5rem] border border-line bg-white p-5 transition-shadow hover:shadow-lift">
                <span className="w-20 shrink-0"><ServiceIllustration name={item.illustration} /></span>
                <span><span className="block font-display text-lg font-semibold">{item.title}</span><span className="text-sm text-slate">{item.tagline}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
