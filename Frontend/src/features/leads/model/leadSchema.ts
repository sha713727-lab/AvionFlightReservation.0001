/**
 * Client-side checks that mirror the API's rules and messages. Hand-written so the form ships no schema
 * library; the API validates every field again with zod and remains the source of truth.
 */
export type LeadFormValues = { name: string; phone: string; need: string; preferredTime: string; message: string; consent: boolean }
export type LeadFieldErrors = Partial<Record<keyof LeadFormValues, string>>

export function validateLeadForm(values: LeadFormValues): { ok: true; data: LeadFormValues } | { ok: false; errors: LeadFieldErrors } {
  const errors: LeadFieldErrors = {}
  const name = values.name.trim()
  if (name.length < 2) errors.name = 'Enter your name'
  else if (name.length > 80) errors.name = 'Name is too long'
  if (!/^1?[2-9]\d{9}$/.test(values.phone.replace(/\D/g, ''))) errors.phone = 'Enter a USA or Canada phone number'
  if (values.need.trim().length < 2) errors.need = 'Choose what you need help with'
  if (values.message.length > 1500) errors.message = 'Keep it under 1500 characters'
  if (values.consent !== true) errors.consent = 'Please agree so we can call you back'
  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, data: { ...values, name, phone: values.phone.trim(), preferredTime: values.preferredTime.slice(0, 60) } }
}
