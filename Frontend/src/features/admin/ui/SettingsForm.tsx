'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AdminApiError, adminFetch, errorMessage } from '../api/adminClient'
import { type FieldConfig, type RecordValues, toPayload } from '../model/fields'
import { AdminPageTitle } from './AdminShell'
import { RecordForm } from './RecordForm'

const FIELDS: FieldConfig[] = [
  { key: 'brandName', label: 'Brand name', type: 'text' },
  { key: 'tagline', label: 'Tagline', type: 'text' },
  { key: 'phoneDisplay', label: 'Phone (as shown)', type: 'text' },
  { key: 'phoneE164', label: 'Phone (dial format)', type: 'text', help: '+18777029887' },
  { key: 'email', label: 'Email', type: 'text' },
  { key: 'supportHours', label: 'Support hours', type: 'text' },
  { key: 'mailingAddress', label: 'Mailing address', type: 'text', wide: true },
  { key: 'legalEntityName', label: 'Legal company name', type: 'text', nullable: true },
  { key: 'licenceNumber', label: 'Travel licence number (e.g. TICO)', type: 'text', nullable: true },
  { key: 'disclosureShort', label: 'Short disclosure', type: 'textarea' },
  { key: 'disclosureFull', label: 'Full disclosure (footer)', type: 'textarea' },
  { key: 'seoTitle', label: 'Home SEO title', type: 'text' },
  { key: 'seoDescription', label: 'Home SEO description', type: 'text' },
  { key: 'googleAdsId', label: 'Google Ads ID', type: 'text', nullable: true, help: 'AW-123456789' },
  { key: 'callConversionTag', label: 'Call conversion (send_to)', type: 'text', nullable: true, help: 'AW-123456789/AbCdEf' },
  { key: 'leadConversionTag', label: 'Lead conversion (send_to)', type: 'text', nullable: true, help: 'AW-123456789/GhIjKl' },
  { key: 'callbacksEnabled', label: 'Callback forms enabled', type: 'boolean' },
]

export function SettingsForm() {
  const [values, setValues] = useState<RecordValues | null>(null)
  const [pending, setPending] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => { adminFetch<RecordValues>('/admin/settings').then(setValues).catch((e: unknown) => toast.error(errorMessage(e))) }, [])

  async function save() {
    if (!values || pending) return
    setPending(true)
    setErrors({})
    try {
      setValues(await adminFetch<RecordValues>('/admin/settings', { method: 'PUT', body: toPayload(FIELDS, values) }))
      toast.success('Settings saved. The website updates within a minute.')
    } catch (error) {
      if (error instanceof AdminApiError) setErrors(Object.fromEntries(error.issues.map((i) => [i.field, i.message])))
      toast.error(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <div>
      <AdminPageTitle title="Settings" description="Business details, disclosures and Google Ads tracking used across the whole site." />
      <div className="card p-6 md:p-8">
        {values ? <RecordForm idPrefix="settings" fields={FIELDS} values={values} onChange={setValues} onSubmit={save} pending={pending} errors={errors} /> : <p className="text-slate">Loading…</p>}
      </div>
    </div>
  )
}
