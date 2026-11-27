'use client'

import { useRef, useState } from 'react'
import { readAttribution } from '../model/attribution'
import { type LeadFieldErrors, type LeadFormValues, validateLeadForm } from '../model/leadSchema'
import { trackLead } from '../model/tracking'

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; reference: string }
  | { status: 'error'; message: string }

type ApiProblem = { title?: string; errors?: { field: string; message: string }[] }

const TIMEOUT_MS = 10_000

/**
 * One idempotency key per logical submission: retries and double clicks reuse it,
 * so the API creates at most one lead. A new key is minted only after success.
 */
export function useLeadSubmit(conversionTag: string | null) {
  const [state, setState] = useState<SubmitState>({ status: 'idle' })
  const [fieldErrors, setFieldErrors] = useState<LeadFieldErrors>({})
  const keyRef = useRef<string>('')

  async function submit(values: LeadFormValues, honeypot: string): Promise<void> {
    if (state.status === 'submitting') return
    const parsed = validateLeadForm(values)
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    if (!keyRef.current) keyRef.current = crypto.randomUUID()
    setState({ status: 'submitting' })

    try {
      const response = await fetch('/api/v1/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': keyRef.current },
        body: JSON.stringify({ type: 'callback', ...parsed.data, website: honeypot, ...readAttribution() }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (response.ok) {
        const body = (await response.json()) as { data: { reference: string } }
        trackLead(conversionTag, body.data.reference, parsed.data.need)
        keyRef.current = ''
        setState({ status: 'success', reference: body.data.reference })
        return
      }
      const problem = (await response.json().catch(() => ({}))) as ApiProblem
      if (problem.errors?.length) {
        const errors: LeadFieldErrors = {}
        for (const issue of problem.errors) errors[issue.field as keyof LeadFormValues] ??= issue.message
        setFieldErrors(errors)
      }
      const message =
        response.status === 429 ? 'You have sent a few requests already. Please call us or try again shortly.' : problem.title
      setState({ status: 'error', message: message ?? 'We could not send your request. Please call us instead.' })
    } catch {
      setState({ status: 'error', message: 'Connection problem. Your request may not have been sent. Please try again or call us.' })
    }
  }

  const clearError = (field: keyof LeadFormValues) =>
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })

  return { state, fieldErrors, submit, clearError, reset: () => setState({ status: 'idle' }) }
}
