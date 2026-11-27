'use client'

import { Plus, Trash2 } from 'lucide-react'
import { SelectField, TextAreaField, TextField } from '@/shared/ui/fields'
import { ITEM_OPTIONS, ITEM_TEMPLATES } from '../model/blocks'

type Item = Record<string, unknown>

const LABELS: Record<string, string> = {
  ctaLabel: 'Button label', href: 'Link', illustration: 'Animated illustration', icon: 'Animated icon', group: 'Group', value: 'Value',
  diy: 'Do it yourself', portal: 'Booking portal', us: 'Calling a specialist', tone: 'Style',
}

const labelFor = (key: string) => LABELS[key] ?? key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

/** Edits a block's repeatable items. The shape comes from the first item, or a template for blocks that can start empty. */
export function ItemsEditor({ blockKey, items, onChange }: { blockKey: string; items: Item[]; onChange: (items: Item[]) => void }) {
  const template = items[0] ?? ITEM_TEMPLATES[blockKey]
  if (!template) return <p className="text-sm text-slate md:col-span-2">This section has no repeatable items.</p>
  const keys = Object.keys(template)
  const canEmpty = Boolean(ITEM_TEMPLATES[blockKey])

  const update = (index: number, key: string, value: unknown) => onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)))
  const add = () => onChange([...items, Object.fromEntries(keys.map((key) => [key, Array.isArray(template[key]) ? [] : (ITEM_OPTIONS[key]?.[0] ?? '')]))])
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index))

  return (
    <div className="md:col-span-2">
      <h3 className="text-lg">Items</h3>
      {blockKey === 'stats' ? <p className="mt-1 text-sm text-slate">Only enter numbers you can prove. The section stays hidden while this list is empty.</p> : null}
      {items.length === 0 ? <p className="mt-3 text-sm text-slate">No items yet.</p> : null}
      <ol className="mt-3 space-y-4">
        {items.map((item, index) => (
          <li key={index} className="rounded-2xl border border-line bg-cloud p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate">Item {index + 1}</span>
              <button type="button" onClick={() => remove(index)} disabled={items.length === 1 && !canEmpty} aria-label={`Remove item ${index + 1}`}
                className="grid size-9 place-items-center rounded-xl text-slate hover:bg-danger/10 hover:text-danger disabled:opacity-30"><Trash2 className="size-4" aria-hidden /></button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {keys.map((key) => {
                const id = `${blockKey}-${index}-${key}`
                const value = item[key]
                const options = ITEM_OPTIONS[key]
                if (Array.isArray(value)) {
                  return <TextAreaField key={key} id={id} label={`${labelFor(key)} (one per line)`} className="md:col-span-2" value={value.join('\n')}
                    onChange={(e) => update(index, key, e.target.value.split('\n').map((v) => v.trim()).filter(Boolean))} />
                }
                if (options) {
                  return <SelectField key={key} id={id} label={labelFor(key)} value={String(value ?? '')} options={options.map((o) => ({ value: o, label: o }))}
                    onChange={(e) => update(index, key, e.target.value)} />
                }
                return <TextField key={key} id={id} label={labelFor(key)} value={String(value ?? '')} onChange={(e) => update(index, key, e.target.value)} />
              })}
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={add} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-royal"><Plus className="size-4" aria-hidden />Add item</button>
    </div>
  )
}
