'use client'

import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { TextAreaField, TextField } from '@/shared/ui/fields'
import type { FieldConfig, Pair } from '../model/fields'

type Props = { id: string; field: FieldConfig; value: unknown; onChange: (rows: Pair[]) => void; error?: string | undefined }

/** Ordered list of two-part rows, e.g. step title + text or question + answer. */
export function PairsEditor({ id, field, value, onChange, error }: Props) {
  if (!field.pair) return null
  const { a, b, aLabel, bLabel } = field.pair
  const rows = Array.isArray(value) ? (value as Pair[]) : []
  const update = (index: number, key: string, text: string) => onChange(rows.map((row, i) => (i === index ? { ...row, [key]: text } : row)))
  const move = (index: number, by: number) => {
    const next = [...rows]
    const [row] = next.splice(index, 1)
    if (row) next.splice(index + by, 0, row)
    onChange(next)
  }

  return (
    <fieldset className="md:col-span-2">
      <legend className="mb-2 text-sm font-semibold text-ink">{field.label}</legend>
      {rows.length === 0 ? <p className="mb-2 text-sm text-slate">None yet.</p> : null}
      <ol className="space-y-3">
        {rows.map((row, index) => (
          <li key={index} className="rounded-2xl border border-line bg-cloud p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate">{index + 1}</span>
              <div className="flex gap-1">
                <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} className="grid size-9 place-items-center rounded-xl text-slate hover:bg-white disabled:opacity-30"><ArrowUp className="size-4" aria-hidden /></button>
                <button type="button" aria-label="Move down" disabled={index === rows.length - 1} onClick={() => move(index, 1)} className="grid size-9 place-items-center rounded-xl text-slate hover:bg-white disabled:opacity-30"><ArrowDown className="size-4" aria-hidden /></button>
                <button type="button" aria-label={`Remove ${index + 1}`} onClick={() => onChange(rows.filter((_, i) => i !== index))} className="grid size-9 place-items-center rounded-xl text-slate hover:bg-danger/10 hover:text-danger"><Trash2 className="size-4" aria-hidden /></button>
              </div>
            </div>
            <div className="grid gap-3">
              <TextField id={`${id}-${index}-${a}`} label={aLabel} value={row[a] ?? ''} onChange={(e) => update(index, a, e.target.value)} />
              <TextAreaField id={`${id}-${index}-${b}`} label={bLabel} rows={3} value={row[b] ?? ''} onChange={(e) => update(index, b, e.target.value)} />
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onChange([...rows, { [a]: '', [b]: '' }])} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-royal"><Plus className="size-4" aria-hidden />Add</button>
      {error ? <p className="mt-2 text-sm font-medium text-danger">{error}</p> : null}
    </fieldset>
  )
}
