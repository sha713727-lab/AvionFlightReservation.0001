'use client'

import { type ReactNode, useRef } from 'react'
import { cx } from '@/shared/lib/cx'
import { useScrollReveal } from './inView'

/**
 * Adds `is-armed` / `is-in` classes as the group scrolls into view; CSS does the animation. Children are rendered
 * on the server and passed through, so their markup (icons, illustrations) never ships as JavaScript.
 */
export function RevealGroup({ className, rootMargin, children }: { className?: string; rootMargin?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { armed, seen } = useScrollReveal(ref, rootMargin)
  return <div ref={ref} className={cx(className, armed && 'is-armed', seen && 'is-in')}>{children}</div>
}
