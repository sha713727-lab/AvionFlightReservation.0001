'use client'

import { ArrowRight, CheckCircle2, Loader2, Phone } from '@/shared/ui/icons'
import { useEffect, useState } from 'react'
import type { NeedOption, SiteSettings } from '@/shared/api/types'
import { cx } from '@/shared/lib/cx'
import { Button } from '@/shared/ui/Button'
import { useLeadSubmit } from '../hooks/useLeadSubmit'
import { captureAttribution } from '../model/attribution'
import type { LeadFormValues } from '../model/leadSchema'
import { CallLink } from './CallLink'
import { SelectField, TextAreaField, TextField } from '@/shared/ui/fields'

const TIMES = [
  { value: 'As soon as possible', label: 'As soon as possible' },
  { value: 'Morning', label: 'Morning' },
  { value: 'Afternoon', label: 'Afternoon' },
  { value: 'Evening', label: 'Evening' },
]

type CallbackFormProps = {
  settings: SiteSettings
  needs: NeedOption[]
  defaultNeed?: string
  submitLabel?: string
  layout?: 'card' | 'compact'
  showMessage?: boolean
  idPrefix: string
  singleColumn?: boolean
}

const INITIAL: LeadFormValues = { name: '', phone: '', need: '', preferredTime: 'As soon as possible', message: '', consent: false }

export function CallbackForm({ settings, needs, defaultNeed = '', submitLabel = 'Request a callback', layout = 'card', showMessage = false, idPrefix, singleColumn = false }: CallbackFormProps) {
  const [values, setValues] = useState<LeadFormValues>({ ...INITIAL, need: defaultNeed })
  const [honeypot, setHoneypot] = useState('')
  const { state, fieldErrors, submit, clearError, reset } = useLeadSubmit(settings.leadConversionTag)
  const compact = layout === 'compact'
  const id = (name: string) => `${idPrefix}-${name}`

  useEffect(() => captureAttribution(), [])

  if (!settings.callbacksEnabled) {
    return (
      <div className="rounded-3xl bg-mist p-6 text-center">
        <p className="font-semibold">Call us directly to speak with a specialist.</p>
        <CallLink settings={settings} placement={`${idPrefix}-disabled`} className="mt-4" />
      </div>
    )
  }

  const set = <K extends keyof LeadFormValues>(key: K, value: LeadFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    clearError(key)
  }

  return state.status === 'success' ? (
        <div key="done" className="fade-in flex flex-col items-center gap-3 py-6 text-center" role="status">
          <span className="pop-in">
            <CheckCircle2 className="size-14 text-mint" aria-hidden />
          </span>
          <h3 className="text-2xl">Request received</h3>
          <p className="max-w-sm text-slate">A specialist will call you during staffed hours. Your reference is <strong className="text-ink">{state.reference}</strong>.</p>
          <p className="text-sm text-mute">In a hurry? Call us now.</p>
          <CallLink settings={settings} placement={`${idPrefix}-success`} />
          <button type="button" onClick={() => { reset(); setValues({ ...INITIAL, need: defaultNeed }) }} className="mt-1 text-sm font-semibold text-royal hover:underline">
            Send another request
          </button>
        </div>
      ) : (
        <form key="form" noValidate onSubmit={(event) => { event.preventDefault(); void submit(values, honeypot) }}
          className={cx('grid gap-4', compact ? 'md:grid-cols-[1fr_1fr_1fr_auto] md:items-end' : singleColumn ? 'grid-cols-1' : 'sm:grid-cols-2')}>
          <TextField id={id('name')} label="Your name" autoComplete="name" value={values.name} error={fieldErrors.name}
            onChange={(event) => set('name', event.target.value)} placeholder="Full name" />
          <TextField id={id('phone')} label="Phone number" type="tel" autoComplete="tel" inputMode="tel" value={values.phone}
            error={fieldErrors.phone} onChange={(event) => set('phone', event.target.value)} placeholder="(416) 555-0123" />
          <SelectField id={id('need')} label="I need help with" options={needs} placeholder="Choose one" value={values.need}
            error={fieldErrors.need} onChange={(event) => set('need', event.target.value)} />
          {!compact ? (
            <SelectField id={id('time')} label="Best time to call" options={TIMES} value={values.preferredTime}
              onChange={(event) => set('preferredTime', event.target.value)} />
          ) : null}
          {showMessage ? (
            <TextAreaField id={id('message')} label="Trip details (optional)" className="sm:col-span-2" value={values.message}
              error={fieldErrors.message} onChange={(event) => set('message', event.target.value)} placeholder="Dates, destination, booking reference…" />
          ) : null}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(event) => setHoneypot(event.target.value)}
            className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden />
          <label className={cx('flex items-start gap-3 text-sm text-slate', compact ? 'md:col-span-4' : 'sm:col-span-2')}>
            <input type="checkbox" checked={values.consent === true} onChange={(event) => set('consent', event.target.checked)}
              className="mt-0.5 size-5 shrink-0 rounded accent-royal" aria-invalid={Boolean(fieldErrors.consent)} />
            <span>
              I agree to be contacted about my request. We quote our assistance fee before any paid work and never ask for passwords.
              {fieldErrors.consent ? <span role="alert" className="block font-medium text-danger">{fieldErrors.consent}</span> : null}
            </span>
          </label>
          <Button type="submit" size="lg" disabled={state.status === 'submitting'} className={cx(compact ? 'md:h-12' : 'sm:col-span-2')}>
            {state.status === 'submitting' ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Phone className="size-5" aria-hidden />}
            {state.status === 'submitting' ? 'Sending…' : submitLabel}
            {state.status !== 'submitting' ? <ArrowRight className="size-4" aria-hidden /> : null}
          </Button>
          {state.status === 'error' ? (
            <p role="alert" className={cx('rounded-2xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger', compact ? 'md:col-span-4' : 'sm:col-span-2')}>{state.message}</p>
          ) : null}
        </form>
      )
}
