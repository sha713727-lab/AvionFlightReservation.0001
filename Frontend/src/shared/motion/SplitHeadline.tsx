import { cn } from '@/shared/lib/cn'

type SplitHeadlineProps = { text: string; className?: string; as?: 'h1' | 'h2'; delay?: number }

/**
 * Word-by-word masked rise, rendered on the server and animated with CSS on first paint.
 * The heading keeps its real text for search engines and screen readers (aria-label); no JavaScript is needed.
 */
export function SplitHeadline({ text, className, as: Tag = 'h1', delay = 0.1 }: SplitHeadlineProps) {
  const words = text.split(/\s+/).filter(Boolean)
  return (
    <Tag className={cn(className)} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true">
          <span className="sh-mask"><span className="sh-word" style={{ animationDelay: `${delay + index * 0.06}s` }}>{word}</span></span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  )
}
