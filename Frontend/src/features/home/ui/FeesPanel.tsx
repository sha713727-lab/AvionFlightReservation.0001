import { CheckCircle2, Info } from '@/shared/ui/icons'
import { MiniIcon } from '@/shared/illustrations/MiniIcons'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import Link from 'next/link'
import type { ContentBlock, FeeItem } from '@/shared/api/types'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'

export function FeesPanel({ block }: { block: ContentBlock<FeeItem> }) {
  const ours = block.items.filter((item) => item.group === 'assistance')
  const supplier = block.items.filter((item) => item.group === 'supplier')

  return (
    <section id="fees" aria-labelledby="fees-title" className="scroll-mt-20 py-24 md:py-32">
      <div className="container-page">
        <SectionHeading id="fees-title" title={block.title} subtitle={block.subtitle} />
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <Reveal className="relative overflow-hidden rounded-[1.75rem] bg-royal p-8 text-white md:p-10">
            <div className="absolute -right-16 -top-16 size-56 rounded-full bg-white/10" aria-hidden />
            <span className="grid size-20 place-items-center rounded-3xl bg-white"><MiniIcon name="receipt" /></span>
            <h3 className="mt-6 text-2xl text-white">Our assistance fee covers</h3>
            <p className="mt-2 text-white/90">Quoted in writing. Charged only after you accept.</p>
            <ul className="mt-7 space-y-3.5">
              {ours.map((item) => (
                <li key={item.text} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />{item.text}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="rounded-[1.75rem] border border-line bg-cream p-8 md:p-10">
            <span className="grid size-20 place-items-center rounded-3xl bg-white"><div className="w-16"><ServiceIllustration name="hotel" /></div></span>
            <h3 className="mt-6 text-2xl">Charged separately by suppliers</h3>
            <p className="mt-2 text-slate">Airlines, hotels and programs set and collect these.</p>
            <ul className="mt-7 space-y-3.5">
              {supplier.map((item) => (
                <li key={item.text} className="flex items-start gap-3 text-ink-2"><span className="mt-2 size-2 shrink-0 rounded-full bg-gold" aria-hidden />{item.text}</li>
              ))}
            </ul>
          </Reveal>
        </div>
        {block.body ? (
          <Reveal className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl bg-mist px-5 py-4 text-slate">
            <Info className="mt-0.5 size-5 shrink-0 text-royal" aria-hidden />
            <p>{block.body} <Link href="/service-fees" className="font-semibold text-royal hover:underline">Read the fee policy</Link></p>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
