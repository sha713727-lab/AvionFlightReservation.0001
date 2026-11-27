'use client'

import { Bold, Eye, Heading2, Heading3, ImagePlus, Link2, List, Pencil, Quote } from 'lucide-react'
import { useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { RichText } from '@/shared/ui/RichText'
import { MediaPickerDialog } from './MediaPickerDialog'

type Props = { id: string; label: string; value: string; onChange: (value: string) => void; error?: string | undefined }

type Edit = { before: string; after?: string; placeholder: string; line?: boolean }

const TOOLS = [
  { label: 'Heading', icon: Heading2, edit: { before: '## ', placeholder: 'Section heading', line: true } },
  { label: 'Sub-heading', icon: Heading3, edit: { before: '### ', placeholder: 'Sub-heading', line: true } },
  { label: 'Bold', icon: Bold, edit: { before: '**', after: '**', placeholder: 'bold text' } },
  { label: 'Link', icon: Link2, edit: { before: '[', after: '](/services)', placeholder: 'link text' } },
  { label: 'List', icon: List, edit: { before: '- ', placeholder: 'List item', line: true } },
  { label: 'Quote', icon: Quote, edit: { before: '> ', placeholder: 'Highlighted tip', line: true } },
] as const satisfies readonly { label: string; icon: unknown; edit: Edit }[]

/** Markdown body editor with a formatting toolbar, image insert from the media library and a live preview. */
export function MarkdownEditor({ id, label, value, onChange, error }: Props) {
  const area = useRef<HTMLTextAreaElement>(null)
  const [preview, setPreview] = useState(false)
  const [picking, setPicking] = useState(false)

  function apply({ before, after = '', placeholder, line }: Edit) {
    const el = area.current
    const start = el?.selectionStart ?? value.length
    const end = el?.selectionEnd ?? value.length
    const selected = value.slice(start, end) || placeholder
    const lead = line && start > 0 && value[start - 1] !== '\n' ? '\n' : ''
    const insert = `${lead}${before}${selected}${after}`
    onChange(value.slice(0, start) + insert + value.slice(end))
    requestAnimationFrame(() => {
      el?.focus()
      const from = start + lead.length + before.length
      el?.setSelectionRange(from, from + selected.length)
    })
  }

  return (
    <div className="md:col-span-2">
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-ink">{label}</label>
        <button type="button" onClick={() => setPreview(!preview)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal">
          {preview ? <><Pencil className="size-4" aria-hidden />Edit</> : <><Eye className="size-4" aria-hidden />Preview</>}
        </button>
      </div>
      <div className={cn('overflow-hidden rounded-2xl border bg-white', error ? 'border-danger' : 'border-line')}>
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1 border-b border-line bg-cloud p-2">
          {TOOLS.map(({ label: name, icon: Icon, edit }) => (
            <button key={name} type="button" disabled={preview} onClick={() => apply(edit)} aria-label={name} title={name}
              className="grid size-9 place-items-center rounded-lg text-slate hover:bg-white hover:text-royal disabled:opacity-40"><Icon className="size-4" aria-hidden /></button>
          ))}
          <button type="button" disabled={preview} onClick={() => setPicking(true)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-royal hover:bg-white disabled:opacity-40"><ImagePlus className="size-4" aria-hidden />Insert image</button>
        </div>
        {preview ? (
          <div className="prose-legal max-h-[34rem] min-h-[20rem] overflow-y-auto p-6"><RichText source={value} /></div>
        ) : (
          <textarea ref={area} id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={20} spellCheck
            aria-invalid={error ? true : undefined}
            className="block w-full resize-y p-4 font-mono text-sm leading-relaxed outline-none" />
        )}
      </div>
      <p className="mt-1.5 text-xs text-mute">## heading · ### sub-heading · - list · &gt; quote · **bold** · [text](/link) · ![description](/media/…webp)</p>
      {error ? <p className="mt-1 text-sm font-medium text-danger">{error}</p> : null}
      <MediaPickerDialog kind="image" open={picking} onOpenChange={setPicking}
        onSelect={(item) => apply({ before: `![${item.alt || 'Image'}](${item.url})`, placeholder: '', line: true })} />
    </div>
  )
}
