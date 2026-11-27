'use client'

import { type RefObject, useEffect, useState } from 'react'

type Callback = () => void
const observers = new Map<string, IntersectionObserver>()
const callbacks = new WeakMap<Element, Callback>()

/** One shared IntersectionObserver per rootMargin; calls `onEnter` once, then stops watching. */
export function observeOnce(element: Element, onEnter: Callback, rootMargin = '0px 0px -60px 0px'): () => void {
  let observer = observers.get(rootMargin)
  if (!observer) {
    observer = new IntersectionObserver((entries, self) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        callbacks.get(entry.target)?.()
        callbacks.delete(entry.target)
        self.unobserve(entry.target)
      }
    }, { rootMargin })
    observers.set(rootMargin, observer)
  }
  callbacks.set(element, onEnter)
  observer.observe(element)
  const current = observer
  return () => { callbacks.delete(element); current.unobserve(element) }
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Scroll-triggered state for CSS animations. `armed` is set after mount only for elements that are still below
 * the fold (so the server HTML and no-JS visitors always see the finished state); `seen` flips when they enter.
 */
export function useScrollReveal(ref: RefObject<Element | null>, rootMargin?: string): { armed: boolean; seen: boolean } {
  const [state, setState] = useState({ armed: false, seen: false })
  useEffect(() => {
    const element = ref.current
    if (!element || prefersReducedMotion() || element.getBoundingClientRect().top < window.innerHeight * 0.8) return
    setState({ armed: true, seen: false })
    return observeOnce(element, () => setState({ armed: true, seen: true }), rootMargin)
  }, [ref, rootMargin])
  return state
}
