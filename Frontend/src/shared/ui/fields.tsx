import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cx } from '@/shared/lib/cx'

const control =
  'w-full rounded-2xl border bg-white px-4 text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-mute focus:border-royal focus:ring-4 focus:ring-royal/15'

type FieldShellProps = { id: string; label: string; error?: string | undefined; children: ReactNode; className?: string | undefined }

export function FieldShell({ id, label, error, children, className }: FieldShellProps) {
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">{label}</label>
      {children}
      {error ? <p id={`${id}-error`} role="alert" className="text-sm font-medium text-danger">{error}</p> : null}
    </div>
  )
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string | undefined }

export function TextField({ id, label, error, className, ...props }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} className={className}>
      <input id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        className={cx(control, 'h-12', error ? 'border-danger' : 'border-line')} {...props} />
    </FieldShell>
  )
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  id: string
  label: string
  error?: string | undefined
  options: { value: string; label: string }[]
  placeholder?: string
}

export function SelectField({ id, label, error, options, placeholder, className, ...props }: SelectFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} className={className}>
      <select id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        className={cx(control, 'h-12 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 stroke=%27%230b1b3a%27 stroke-width=%272%27 fill=%27none%27/%3E%3C/svg%3E")] bg-[position:right_1rem_center] bg-no-repeat pr-10',
          error ? 'border-danger' : 'border-line')} {...props}>
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </FieldShell>
  )
}

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string; label: string; error?: string | undefined }

export function TextAreaField({ id, label, error, className, ...props }: TextAreaFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} className={className}>
      <textarea id={id} name={id} rows={props.rows ?? 3} aria-invalid={Boolean(error)}
        className={cx(control, 'resize-y py-3', error ? 'border-danger' : 'border-line')} {...props} />
    </FieldShell>
  )
}
