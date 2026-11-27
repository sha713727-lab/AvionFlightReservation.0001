import { Check, Minus, X } from '@/shared/ui/icons'
import type { ComparisonItem, ContentBlock } from '@/shared/api/types'
import { cn } from '@/shared/lib/cn'
import { Reveal } from '@/shared/motion/Reveal'
import { SectionHeading } from '@/shared/ui/SectionHeading'

const CELL: Record<ComparisonItem['us'], { icon: typeof Check; label: string; tone: string }> = {
  yes: { icon: Check, label: 'Yes', tone: 'bg-mint-soft text-mint' },
  no: { icon: X, label: 'No', tone: 'bg-line text-slate' },
  sometimes: { icon: Minus, label: 'Sometimes', tone: 'bg-gold-soft text-[#8a5f0f]' },
}

function Mark({ value }: { value: ComparisonItem['us'] }) {
  const { icon: Icon, label, tone } = CELL[value]
  return <span className={cn('mx-auto grid size-8 place-items-center sm:size-9 rounded-full', tone)} title={label}><Icon className="size-4" aria-hidden /><span className="sr-only">{label}</span></span>
}

export function ComparisonTable({ block }: { block: ContentBlock<ComparisonItem> }) {
  return (
    <section aria-labelledby="compare-title" className="py-24 md:py-28">
      <div className="container-page">
        <SectionHeading id="compare-title" title={block.title} subtitle={block.subtitle} />
        <Reveal className="mx-auto mt-14 max-w-4xl">
          <table className="w-full table-fixed border-separate border-spacing-0 text-center text-sm sm:text-base">
            <thead>
              <tr className="text-sm font-bold text-slate">
                <th className="w-[40%] p-2 text-left font-bold sm:w-auto sm:p-4">What you get</th>
                <th className="p-2 sm:p-4"><span className="sm:hidden">DIY</span><span className="hidden sm:inline">Do it yourself</span></th>
                <th className="p-2 sm:p-4"><span className="sm:hidden">Portal</span><span className="hidden sm:inline">Booking portal</span></th>
                <th className="rounded-t-2xl bg-royal p-2 text-white sm:p-4"><span className="sm:hidden">Us</span><span className="hidden sm:inline">Call a specialist</span></th>
              </tr>
            </thead>
            <tbody>
              {block.items.map((row, index) => (
                <tr key={row.feature} className="border-b border-line">
                  <td className="border-b border-line p-2 text-left font-medium sm:p-4">{row.feature}</td>
                  <td className="border-b border-line p-2 sm:p-4"><Mark value={row.diy} /></td>
                  <td className="border-b border-line p-2 sm:p-4"><Mark value={row.portal} /></td>
                  <td className={cn('border-b border-royal/15 bg-mist p-2 sm:p-4', index === block.items.length - 1 && 'rounded-b-2xl')}><Mark value={row.us} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  )
}
