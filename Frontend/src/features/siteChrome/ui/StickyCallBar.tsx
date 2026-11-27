'use client'

import { Phone } from '@/shared/ui/icons'
import { useEffect, useState } from 'react'
import { trackCallClick } from '@/features/leads'
import type { SiteSettings } from '@/shared/api/types'
import { cx } from '@/shared/lib/cx'

/** Desktop: a call card that slides in after the visitor scrolls past the hero. */
export function StickyCallBar({ settings }: { settings: SiteSettings }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.9)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <aside aria-label="Quick call">
    <a
          href={`tel:${settings.phoneE164}`}
          onClick={() => trackCallClick(settings.callConversionTag, 'sticky-desktop')}
          aria-hidden={!visible}
          tabIndex={visible ? 0 : -1}
          className={cx('fixed bottom-6 right-6 z-40 hidden items-center gap-4 rounded-[1.25rem] bg-ink py-3 pl-3 pr-6 text-white shadow-2xl transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:flex',
            visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-8 opacity-0')}
        >
          <span className="relative grid size-12 place-items-center rounded-2xl bg-gold text-ink">
            <span className="absolute inset-0 animate-pulse-ring rounded-2xl bg-gold" aria-hidden />
            <Phone className="relative size-5" aria-hidden />
          </span>
          <span>
            <span className="block text-xs font-semibold text-white/60">Talk to a specialist</span>
            <span className="block font-display text-lg font-semibold">{settings.phoneDisplay}</span>
          </span>
        </a>
    </aside>
  )
}
