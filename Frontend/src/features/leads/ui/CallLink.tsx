'use client'

import { Phone } from '@/shared/ui/icons'
import type { SiteSettings } from '@/shared/api/types'
import { cx } from '@/shared/lib/cx'
import { buttonVariants } from '@/shared/ui/buttonVariants'
import { trackCallClick } from '../model/tracking'

type CallLinkProps = {
  settings: SiteSettings
  placement: string
  variant?: 'primary' | 'gold' | 'dark' | 'outline' | 'ghostLight'
  size?: 'sm' | 'md' | 'lg' | 'lgWide' | 'xl'
  label?: string
  className?: string
}

/** Tap-to-call link that records a call conversion. */
export function CallLink({ settings, placement, variant = 'gold', size = 'md', label, className }: CallLinkProps) {
  return (
    <a href={`tel:${settings.phoneE164}`} onClick={() => trackCallClick(settings.callConversionTag, placement)}
      className={cx(buttonVariants({ variant, size }), className)}>
      <Phone className="size-[1.1em]" aria-hidden />
      <span>{label ?? settings.phoneDisplay}</span>
    </a>
  )
}
