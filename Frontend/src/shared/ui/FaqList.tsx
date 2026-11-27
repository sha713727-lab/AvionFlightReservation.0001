import { Plus } from '@/shared/ui/icons'

type FaqListProps = { items: { question: string; answer: string }[]; group: string }

/**
 * Accessible FAQ accordion with zero JavaScript: native <details>/<summary>. The shared `name` makes it
 * exclusive (opening one closes the others) in current browsers; the first answer starts open.
 */
export function FaqList({ items, group }: FaqListProps) {
  return (
    <div className="mx-auto mt-12 flex max-w-3xl flex-col gap-3">
      {items.map((faq, index) => (
        <details key={faq.question} name={group} open={index === 0}
          className="group overflow-hidden rounded-2xl border border-line bg-white open:border-royal/25 open:shadow-soft">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-left font-display text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {faq.question}
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mist text-royal transition-transform duration-300 group-open:rotate-45">
              <Plus className="size-5" aria-hidden />
            </span>
          </summary>
          <p className="px-6 pb-6 leading-relaxed text-slate">{faq.answer}</p>
        </details>
      ))}
    </div>
  )
}
