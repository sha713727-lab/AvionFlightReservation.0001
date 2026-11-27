'use client'

import { Menu } from '@/shared/ui/icons'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CallLink } from '@/features/leads'
import type { SiteSettings } from '@/shared/api/types'
import { cx } from '@/shared/lib/cx'
import { BrandMark } from '@/shared/layout/BrandMark'
import { NAV_LINKS } from '@/shared/layout/navigation'
import { NativeDialog } from '@/shared/ui/NativeDialog'

/** Transparent over the dark hero, turns solid once the page scrolls. */
export function SiteHeader({ settings, overDark = true }: { settings: SiteSettings; overDark?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const dark = overDark && !scrolled

  return (
    <header className={cx('fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300',
      dark ? 'bg-transparent' : 'bg-white/85 shadow-[0_1px_0_rgb(226_232_242)] backdrop-blur-xl')}>
      <div className="container-page flex h-[4.75rem] items-center justify-between gap-4">
        <BrandMark name={settings.brandName} tone={dark ? 'dark' : 'light'} />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href}
              className={cx('rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors',
                dark ? 'text-white/80 hover:text-white' : 'text-slate hover:text-ink')}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <CallLink settings={settings} placement="header" size="sm" variant={dark ? 'gold' : 'primary'} className="max-sm:hidden" />
          <button type="button" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}
            className={cx('grid size-11 place-items-center rounded-full lg:hidden', dark ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-mist')}>
            <Menu className="size-6" aria-hidden />
          </button>
          <NativeDialog open={open} onOpenChange={setOpen} title="Menu" closeLabel="Close menu" className="native-dialog--sheet">
            <nav aria-label="Mobile" className="mt-6 flex flex-col">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setOpen(false)}
                  className="border-b border-line py-4 font-display text-xl font-semibold text-ink">{link.label}</Link>
              ))}
            </nav>
            <CallLink settings={settings} placement="mobile-menu" size="lg" variant="primary" className="mt-auto w-full" />
          </NativeDialog>
        </div>
      </div>
    </header>
  )
}
