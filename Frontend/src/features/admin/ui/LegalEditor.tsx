'use client'

import { ArrowLeft, FileText } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { adminFetch, errorMessage } from '../api/adminClient'
import { type FieldConfig, type RecordValues, toPayload } from '../model/fields'
import { AdminPageTitle } from './AdminShell'
import { RecordForm } from './RecordForm'

type LegalPage = { slug: string; title: string; summary: string; body: string; metaDescription: string }

const FIELDS: FieldConfig[] = [
  { key: 'title', label: 'Title', type: 'text' },
  { key: 'metaDescription', label: 'SEO description', type: 'text' },
  { key: 'summary', label: 'Summary', type: 'text', wide: true },
  { key: 'body', label: 'Body (use “## ” for headings, “- ” for list items, **bold**)', type: 'textarea' },
]

export function LegalEditor() {
  const [pages, setPages] = useState<LegalPage[]>([])
  const [editing, setEditing] = useState<{ slug: string; values: RecordValues } | null>(null)
  const [pending, setPending] = useState(false)

  const load = useCallback(() => { adminFetch<LegalPage[]>('/admin/legal').then(setPages).catch((e: unknown) => toast.error(errorMessage(e))) }, [])
  useEffect(load, [load])

  async function save() {
    if (!editing || pending) return
    setPending(true)
    try {
      await adminFetch(`/admin/legal/${editing.slug}`, { method: 'PUT', body: toPayload(FIELDS, editing.values) })
      toast.success('Policy saved')
      setEditing(null)
      load()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  if (editing) {
    return (
      <div>
        <button type="button" onClick={() => setEditing(null)} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-royal"><ArrowLeft className="size-4" aria-hidden />All policies</button>
        <AdminPageTitle title={String(editing.values.title)} description={`Published at /${editing.slug}`} />
        <div className="card p-6 md:p-8">
          <RecordForm idPrefix="legal" fields={FIELDS} values={editing.values} pending={pending} onChange={(values) => setEditing({ ...editing, values })} onSubmit={save} />
        </div>
      </div>
    )
  }

  return (
    <div>
      <AdminPageTitle title="Policies" description="Legal and policy pages linked in the footer and on landing pages." />
      <ul className="grid gap-3 md:grid-cols-2">
        {pages.map((page) => (
          <li key={page.slug}>
            <button type="button" onClick={() => setEditing({ slug: page.slug, values: page })} className="card flex w-full items-center gap-4 p-5 text-left hover:shadow-lift">
              <span className="grid size-10 place-items-center rounded-xl bg-mist text-royal"><FileText className="size-5" aria-hidden /></span>
              <span><span className="block font-semibold">{page.title}</span><span className="text-sm text-slate">/{page.slug}</span></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
