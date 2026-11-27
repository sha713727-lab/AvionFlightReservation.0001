'use client'

import { useEffect } from 'react'

type LenisInstance = { scrollTo: (target: HTMLElement, options: { offset: number }) => void; destroy: () => void }

/**
 * Lenis smooth scrolling, loaded shortly after first paint so it never competes with it.
 * Disabled for reduced-motion users. In-page anchor links stay deep-linkable and move keyboard focus.
 */
export function SmoothScroll() {
  useEffect(() => {
    let lenis: LenisInstance | null = null
    let cancelled = false
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const start = () => {
      if (reduce) return
      void import('lenis').then(({ default: Lenis }) => {
        if (!cancelled) lenis = new Lenis({ duration: 1.1, smoothWheel: true, autoRaf: true })
      })
    }
    // Start after the page has loaded and the main thread is free.
    const timer = window.setTimeout(start, 1500)

    const onAnchor = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest('a[href^="#"]')
      const id = link?.getAttribute('href')
      if (!id || id === '#') return
      const target = document.getElementById(decodeURIComponent(id.slice(1)))
      if (!target) return
      event.preventDefault()
      if (lenis) lenis.scrollTo(target, { offset: -88 })
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      window.history.pushState(null, '', id)
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
      target.focus({ preventScroll: true })
    }
    document.addEventListener('click', onAnchor)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      document.removeEventListener('click', onAnchor)
      lenis?.destroy()
    }
  }, [])
  return null
}
