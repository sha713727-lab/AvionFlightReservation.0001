'use client'

import { Loader2, Save } from 'lucide-react'
import { SelectField, TextAreaField, TextField } from '@/shared/ui/fields'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/Button'
import { type FieldConfig, isWide, type Pair, type RecordValues, toLocalInput } from '../model/fields'
import { MarkdownEditor } from './MarkdownEditor'
import { MediaField } from './MediaField'
import { PairsEditor } from './PairsEditor'

type RecordFormProps = {
  idPrefix: string
  fields: FieldConfig[]
  values: RecordValues
  onChange: (values: RecordValues) => void
  onSubmit: () => void
  pending: boolean
  errors?: Record<string, string>
  submitLabel?: string
  extraActions?: React.ReactNode
  /** Extra editors rendered above the save button (e.g. a block's items). */
  children?: React.ReactNode
}

/** Renders any field config as an accessible form. Used by every admin editor. */
export function RecordForm({ idPrefix, fields, values, onChange, onSubmit, pending, errors = {}, submitLabel = 'Save changes', extraActions, children }: RecordFormProps) {
  const set = (key: string, value: unknown) => onChange({ ...values, [key]: value })
  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); onSubmit() }} className="grid gap-5 md:grid-cols-2">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.key}`
        const value = values[field.key]
        const error = errors[field.key]
        const className = cn(isWide(field) && 'md:col-span-2')
        if (field.type === 'image' || field.type === 'video') {
          return <MediaField key={field.key} id={id} label={field.label} kind={field.type} error={error} help={field.help}
            value={typeof value === 'string' && value ? value : null}
            onChange={(url, alt) => {
              const next: RecordValues = { ...values, [field.key]: url }
              if (field.altKey && alt && !values[field.altKey]) next[field.altKey] = alt
              onChange(next)
            }} />
        }
        if (field.type === 'pairs') {
          return <PairsEditor key={field.key} id={id} field={field} value={value} error={error} onChange={(rows: Pair[]) => set(field.key, rows)} />
        }
        if (field.type === 'datetime') {
          return <TextField key={field.key} id={id} label={field.label} className={className} error={error} type="datetime-local"
            value={toLocalInput(value)} onChange={(e) => set(field.key, e.target.value ? new Date(e.target.value).toISOString() : null)} />
        }
        if (field.type === 'markdown') {
          return <MarkdownEditor key={field.key} id={id} label={field.label} error={error} value={String(value ?? '')} onChange={(text) => set(field.key, text)} />
        }
        if (field.type === 'boolean') {
          return (
            <label key={field.key} className={cn('flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 font-medium', className)}>
              <input type="checkbox" checked={Boolean(value)} onChange={(e) => set(field.key, e.target.checked)} className="size-5 accent-royal" />
              {field.label}
            </label>
          )
        }
        if (field.type === 'select') {
          return <SelectField key={field.key} id={id} label={field.label} className={className} error={error}
            options={(field.options ?? []).map((o) => ({ value: o, label: o }))} value={String(value ?? '')} onChange={(e) => set(field.key, e.target.value)} />
        }
        if (field.type === 'lines') {
          return <TextAreaField key={field.key} id={id} label={`${field.label} (one per line)`} className={className} error={error}
            rows={4} value={(Array.isArray(value) ? value : []).join('\n')} onChange={(e) => set(field.key, e.target.value.split('\n'))} />
        }
        if (field.type === 'textarea') {
          return <TextAreaField key={field.key} id={id} label={field.label} className={className} error={error}
            rows={field.key === 'body' ? 6 : 4} value={String(value ?? '')} onChange={(e) => set(field.key, e.target.value)} />
        }
        return <TextField key={field.key} id={id} label={field.label} className={className} error={error}
          type={field.type === 'number' ? 'number' : field.type === 'password' ? 'password' : 'text'} value={value === null || value === undefined ? '' : String(value)}
          onChange={(e) => set(field.key, field.type === 'number' ? e.target.valueAsNumber : e.target.value)}
          {...(field.help ? { placeholder: field.help } : {})} />
      })}
      {children}
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />}
          {pending ? 'Saving…' : submitLabel}
        </Button>
        {extraActions}
      </div>
    </form>
  )
}
