'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { AdminApiError, adminFetch, errorMessage } from '../api/adminClient'
import type { FieldConfig, RecordValues } from '../model/fields'
import { AdminPageTitle } from './AdminShell'
import { RecordForm } from './RecordForm'

const FIELDS: FieldConfig[] = [
  { key: 'currentPassword', label: 'Current password', type: 'password', wide: true },
  { key: 'newPassword', label: 'New password (12+ characters)', type: 'password', wide: true },
]

export function PasswordForm() {
  const [values, setValues] = useState<RecordValues>({ currentPassword: '', newPassword: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)

  async function save() {
    if (pending) return
    setPending(true)
    setErrors({})
    try {
      await adminFetch('/admin/auth/password', { method: 'PUT', body: values })
      toast.success('Password changed. Other sessions were signed out.')
      setValues({ currentPassword: '', newPassword: '' })
    } catch (error) {
      if (error instanceof AdminApiError) setErrors(Object.fromEntries(error.issues.map((i) => [i.field, i.message])))
      toast.error(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="max-w-xl">
      <AdminPageTitle title="Security" description="Changing your password signs out every other session." />
      <div className="card p-6 md:p-8">
        <RecordForm idPrefix="password" fields={FIELDS} values={values} onChange={setValues} onSubmit={save} pending={pending} errors={errors} submitLabel="Change password" />
      </div>
    </div>
  )
}
