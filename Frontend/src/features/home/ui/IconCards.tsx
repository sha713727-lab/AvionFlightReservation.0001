import type { ContentBlock, TrustItem } from '@/shared/api/types'
import { MiniIcon } from '@/shared/illustrations/MiniIcons'
import { cn } from '@/shared/lib/cn'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'

type IconCardsProps = { block: ContentBlock<TrustItem>; tone?: 'light' | 'tinted'; id: string }

/** Animated-icon cards used for "Why travellers call us" and "Our promises". */
export function IconCards({ block, tone = 'light', id }: IconCardsProps) {
  return (
    <section aria-labelledby={id} className={cn('py-24 md:py-28', tone === 'tinted' && 'bg-cloud')}>
      <div className="container-page">
        <SectionHeading id={id} title={block.title} subtitle={block.subtitle} />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {block.items.map((item, index) => (
            <Reveal as="li" key={item.title} delay={index * 0.08}
              className="group rounded-[1.5rem] border border-line bg-white p-7 text-center transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lift">
              <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-mist transition-colors group-hover:bg-gold-soft">
                <MiniIcon name={item.icon} />
              </span>
              <h3 className="mt-5 text-lg">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-slate">{item.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
