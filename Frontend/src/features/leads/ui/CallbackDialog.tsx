'use client'

import { Loader2, MessageSquareText } from '@/shared/ui/icons'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import type { NeedOption, SiteSettings } from '@/shared/api/types'
import { cx } from '@/shared/lib/cx'
import { NativeDialog } from '@/shared/ui/NativeDialog'
import { captureAttribution } from '../model/attribution'
import { CallLink } from './CallLink'

const loadForm = () => import('./CallbackForm').then((module) => module.CallbackForm)
/** The form and its validation code load only when a visitor opens the dialog (or hovers the button). */
const CallbackForm = dynamic(loadForm, {
  ssr: false,
  loading: () => <div className="grid h-72 place-items-center"><Loader2 className="size-7 animate-spin text-royal" aria-label="Loading form" /></div>,
})

type CallbackDialogProps = {
  settings: SiteSettings
  needs: NeedOption[]
  defaultNeed?: string
  label?: string
  tone?: 'light' | 'dark'
  className?: string
  idPrefix: string
}

/** Secondary option: a quiet link that opens the callback form in a dialog. The phone call stays the main action. */
export function CallbackDialog({ settings, needs, defaultNeed = '', label = 'Prefer a callback? Request one', tone = 'dark', className, idPrefix }: CallbackDialogProps) {
  // First-touch ad attribution (UTM, gclid) is captured on every page, before the form is ever loaded.
  const [open, setOpen] = useState(false)
  useEffect(() => captureAttribution(), [])
  if (!settings.callbacksEnabled) return null
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} onPointerEnter={() => void loadForm()} onFocus={() => void loadForm()}
        className={cx('inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline',
          tone === 'dark' ? 'text-white/80 hover:text-white' : 'text-slate hover:text-ink', className)}>
        <MessageSquareText className="size-4" aria-hidden />{label}
      </button>
      <NativeDialog open={open} onOpenChange={setOpen} title="Request a callback" description="We call you during staffed hours. Faster still: call us now." className="native-dialog--center">
        <CallLink settings={settings} placement={`${idPrefix}-dialog`} variant="primary" className="mt-5 w-full" label={`Call ${settings.phoneDisplay}`} />
        <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-mute"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
        <CallbackForm settings={settings} needs={needs} defaultNeed={defaultNeed} singleColumn idPrefix={idPrefix} />
      </NativeDialog>
    </>
  )
}
