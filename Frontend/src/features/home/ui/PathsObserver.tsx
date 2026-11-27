'use client'

import { useEffect, useRef } from 'react'

/**
 * Drives the "start with what you need" scroll story without re-rendering: marks the section live and writes the
 * index of the card crossing the middle of the viewport to `data-active`. CSS swaps the illustration.
 */
export function PathsObserver() {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const section = marker.current?.closest('section')
    const cards = section?.querySelectorAll<HTMLElement>('[data-path]')
    if (!section || !cards?.length) return
    section.classList.add('is-live')
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) section.dataset.active = (entry.target as HTMLElement).dataset.path ?? '0'
    }, { rootMargin: '-45% 0px -45% 0px' })
    cards.forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [])
  return <span ref={marker} hidden />
}
