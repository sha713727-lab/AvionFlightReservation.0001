'use client'

import { CallbackDialog, CallLink } from '@/features/leads'

import type { NeedOption, SiteSettings } from '@/shared/api/types'

/** Small screens: a wide call button always in reach, with a quiet callback option beside it. */
export function MobileCallBar({ settings, needs }: { settings: SiteSettings; needs: NeedOption[] }) {
  return (
    <aside aria-label="Mobile call bar" className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-line bg-white/95 p-3 backdrop-blur-xl md:hidden">
      <CallLink settings={settings} placement="mobile-bar" variant="primary" label={`Call ${settings.phoneDisplay}`} className="flex-1" />
      <CallbackDialog settings={settings} needs={needs} tone="light" idPrefix="mobile" label="Callback" className="px-2" />
    </aside>
  )
}
