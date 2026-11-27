'use client'

import { ArrowLeft, Pencil } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/shared/lib/cn'
import { adminFetch, errorMessage } from '../api/adminClient'
import { BLOCK_NAMES as NAMES, blockFields } from '../model/blocks'
import { type RecordValues, toPayload } from '../model/fields'
import { AdminPageTitle } from './AdminShell'
import { ItemsEditor } from './ItemsEditor'
import { RecordForm } from './RecordForm'

type Block = {
  key: string; title: string; subtitle: string | null; body: string | null; items: Record<string, unknown>[]; isEnabled: boolean
  imageUrl: string | null; imageAlt: string | null; videoUrl: string | null
}

const KEY_ORDER = Object.keys(NAMES)
const order = (key: string) => { const i = KEY_ORDER.indexOf(key); return i === -1 ? 999 : i }

export function BlocksEditor() {
  const [blocks, setBlocks] = useState<Block[] | null>(null)
  const [editing, setEditing] = useState<{ key: string; values: RecordValues; items: Record<string, unknown>[] } | null>(null)
  const [pending, setPending] = useState(false)

  const load = useCallback(() => { adminFetch<Block[]>('/admin/blocks').then(setBlocks).catch((e: unknown) => toast.error(errorMessage(e))) }, [])
  useEffect(load, [load])

  function applyMediaExclusion(key: string, values: RecordValues, previous: RecordValues): RecordValues {
    if (key !== 'hero') return values
    const next = { ...values }
    const imageUrl = typeof next.imageUrl === 'string' ? next.imageUrl : null
    const videoUrl = typeof next.videoUrl === 'string' ? next.videoUrl : null
    const imageChanged = imageUrl !== (previous.imageUrl ?? null)
    const videoChanged = videoUrl !== (previous.videoUrl ?? null)
    if (imageChanged && imageUrl) next.videoUrl = null
    else if (videoChanged && videoUrl) next.imageUrl = null
    return next
  }

  async function save() {
    if (!editing || pending) return
    setPending(true)
    try {
      const values = { ...editing.values }
      if (editing.key === 'hero') {
        const imageUrl = typeof values.imageUrl === 'string' ? values.imageUrl : null
        const videoUrl = typeof values.videoUrl === 'string' ? values.videoUrl : null
        if (imageUrl) values.videoUrl = null
        else if (videoUrl) values.imageUrl = null
      }
      await adminFetch(`/admin/blocks/${editing.key}`, { method: 'PUT', body: {
        ...toPayload(blockFields(editing.key), values),
        imageUrl: values.imageUrl ?? null, imageAlt: values.imageAlt ?? null, videoUrl: values.videoUrl ?? null,
        items: editing.items,
      } })
      toast.success('Saved — live site updated.')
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
        <button type="button" onClick={() => setEditing(null)} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-royal"><ArrowLeft className="size-4" aria-hidden />All sections</button>
        <AdminPageTitle title={NAMES[editing.key] ?? editing.key} />
        <div className="card p-6 md:p-8">
          <RecordForm idPrefix={`block-${editing.key}`} fields={blockFields(editing.key)} values={editing.values} pending={pending}
            onChange={(values) => setEditing({ ...editing, values: applyMediaExclusion(editing.key, values, editing.values) })} onSubmit={save}
            extraActions={null}>
            <div className="border-t border-line pt-6 md:col-span-2">
              <ItemsEditor blockKey={editing.key} items={editing.items} onChange={(items) => setEditing({ ...editing, items })} />
            </div>
          </RecordForm>
        </div>
      </div>
    )
  }

  return (
    <div>
      <AdminPageTitle title="Page content" description="Every heading, paragraph and list on the public pages." />
      <ul className="grid gap-3 md:grid-cols-2">
        {[...(blocks ?? [])].sort((a, b) => order(a.key) - order(b.key)).map((block) => (
          <li key={block.key}>
            <button type="button" onClick={() => setEditing({ key: block.key, values: block, items: block.items })}
              className="card flex w-full items-center gap-4 p-5 text-left transition-shadow hover:shadow-lift">
              <span className={cn('size-2.5 shrink-0 rounded-full', block.isEnabled ? 'bg-mint' : 'bg-line')} />
              <span className="min-w-0 flex-1"><span className="block font-semibold">{NAMES[block.key] ?? block.key}</span><span className="block truncate text-sm text-slate">{block.title}</span></span>
              <Pencil className="size-4 text-mute" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
