'use client'

import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/Button'
import { AdminApiError, adminFetch, errorMessage } from '../api/adminClient'
import { emptyRecord, type RecordValues, toPayload } from '../model/fields'
import type { ResourceConfig } from '../model/resources'
import { AdminPageTitle } from './AdminShell'
import { RecordForm } from './RecordForm'

type Row = RecordValues & { id: string; updatedAt?: string }

/** List + create + edit + delete for one collection, driven entirely by its field config. */
export function ResourceManager({ config }: { config: ResourceConfig }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [editing, setEditing] = useState<{ id: string | null; values: RecordValues; updatedAt?: string } | null>(null)
  const [pending, setPending] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const load = useCallback(() => {
    adminFetch<Row[]>(`/admin/${config.path}`).then(setRows).catch((e: unknown) => toast.error(errorMessage(e)))
  }, [config.path])
  useEffect(load, [load])

  async function save() {
    if (!editing || pending) return
    setPending(true)
    setErrors({})
    const body = toPayload(config.fields, editing.values)
    try {
      if (editing.id) {
        await adminFetch(`/admin/${config.path}/${editing.id}`, { method: 'PUT', body: { ...body, ...(editing.updatedAt ? { expectedUpdatedAt: editing.updatedAt } : {}) } })
      } else {
        await adminFetch(`/admin/${config.path}`, { method: 'POST', body })
      }
      toast.success(`${config.singular[0]?.toUpperCase()}${config.singular.slice(1)} saved`)
      setEditing(null)
      load()
    } catch (error) {
      if (error instanceof AdminApiError) setErrors(Object.fromEntries(error.issues.map((i) => [i.field, i.message])))
      toast.error(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete “${String(row[config.primary])}”? This cannot be undone.`)) return
    try {
      await adminFetch(`/admin/${config.path}/${row.id}`, { method: 'DELETE' })
      toast.success('Deleted')
      load()
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  if (editing) {
    return (
      <div>
        <button type="button" onClick={() => setEditing(null)} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-royal">
          <ArrowLeft className="size-4" aria-hidden />Back to {config.title.toLowerCase()}
        </button>
        <AdminPageTitle title={editing.id ? `Edit ${config.singular}` : `New ${config.singular}`} />
        <div className="card p-6 md:p-8">
          <RecordForm idPrefix={config.path} fields={config.fields} values={editing.values} errors={errors} pending={pending}
            onChange={(values) => setEditing({ ...editing, values })} onSubmit={save} />
        </div>
      </div>
    )
  }

  return (
    <div>
      <AdminPageTitle title={config.title} description={config.description}
        action={<Button onClick={() => { setErrors({}); setEditing({ id: null, values: emptyRecord(config.fields) }) }}><Plus className="size-4" aria-hidden />Add {config.singular}</Button>} />
      <div className="card overflow-hidden">
        {rows === null ? <p className="p-6 text-slate">Loading…</p> : rows.length === 0 ? <p className="p-6 text-slate">Nothing here yet.</p> : (
          <ul className="divide-y divide-line">
            {rows.map((row) => {
              const visible = row.isActive ?? row.isApproved ?? row.status === 'published'
              return (
                <li key={row.id} className="flex items-center gap-4 p-4 md:px-6">
                  <span className={cn('size-2.5 shrink-0 rounded-full', visible ? 'bg-mint' : 'bg-line')} title={visible ? 'Visible' : 'Hidden'} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{String(row[config.primary] ?? '')}</p>
                    {config.secondary ? <p className="truncate text-sm text-slate">{String(row[config.secondary] ?? '')}</p> : null}
                  </div>
                  <button type="button" aria-label="Edit" onClick={() => { setErrors({}); setEditing({ id: row.id, values: row, ...(row.updatedAt ? { updatedAt: row.updatedAt } : {}) }) }}
                    className="grid size-10 place-items-center rounded-xl text-slate hover:bg-mist hover:text-royal"><Pencil className="size-4" aria-hidden /></button>
                  <button type="button" aria-label="Delete" onClick={() => void remove(row)}
                    className="grid size-10 place-items-center rounded-xl text-slate hover:bg-danger/10 hover:text-danger"><Trash2 className="size-4" aria-hidden /></button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
