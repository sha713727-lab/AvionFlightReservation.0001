import { cx } from '@/shared/lib/cx'
import { Reveal } from '@/shared/motion/Reveal'

type SectionHeadingProps = {
  title: string
  subtitle?: string | null | undefined
  align?: 'left' | 'center'
  tone?: 'light' | 'dark'
  className?: string
  id?: string
}

/** Centered section title and subtitle. No eyebrow labels by design. */
export function SectionHeading({ title, subtitle, align = 'center', tone = 'light', className, id }: SectionHeadingProps) {
  const centered = align === 'center'
  return (
    <Reveal className={cx('max-w-3xl', centered && 'mx-auto text-center', className)}>
      <h2 id={id} className={cx('text-[clamp(2rem,4vw,3.1rem)] leading-[1.08]', tone === 'dark' ? 'text-white' : 'text-ink')}>{title}</h2>
      {subtitle ? (
        <p className={cx('mt-4 text-lg leading-relaxed', centered && 'mx-auto max-w-2xl', tone === 'dark' ? 'text-white/70' : 'text-slate')}>{subtitle}</p>
      ) : null}
    </Reveal>
  )
}
