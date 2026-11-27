'use client'

import { type CSSProperties, type ReactNode, type RefObject, useEffect, useRef } from 'react'
import { cx } from '@/shared/lib/cx'
import { observeOnce, prefersReducedMotion } from './inView'

type RevealProps = { children: ReactNode; className?: string; delay?: number; y?: number; as?: 'div' | 'li' | 'article'; immediate?: boolean }

/**
 * Fades content up once when it scrolls into view (CSS transition + one shared observer, no animation library).
 * Content is visible in the server HTML; only elements still below the fold are hidden on mount, so nothing flashes
 * and nothing depends on JavaScript to be readable. `immediate` plays a CSS entrance on first paint instead (heroes).
 */
export function Reveal({ children, className, delay = 0, y = 24, as = 'div', immediate = false }: RevealProps) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const element = ref.current
    if (!element || immediate || prefersReducedMotion()) return
    if (element.getBoundingClientRect().top < window.innerHeight) return
    element.classList.add('reveal-pending')
    return observeOnce(element, () => element.classList.add('reveal-in'))
  }, [immediate])
  const style = { '--reveal-delay': `${delay}s`, '--reveal-y': `${y}px` } as CSSProperties
  const classes = cx(immediate && 'reveal-rise', className)
  if (as === 'li') return <li ref={ref as RefObject<HTMLLIElement>} style={style} className={classes}>{children}</li>
  if (as === 'article') return <article ref={ref} style={style} className={classes}>{children}</article>
  return <div ref={ref as RefObject<HTMLDivElement>} style={style} className={classes}>{children}</div>
}
