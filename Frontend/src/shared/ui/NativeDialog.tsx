'use client'

import { X } from '@/shared/ui/icons'
import { type ReactNode, useEffect, useId, useRef } from 'react'
import { cx } from '@/shared/lib/cx'

type NativeDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  hideTitle?: boolean
  closeLabel?: string
  className?: string
  children: ReactNode
}

/**
 * Modal built on the browser's <dialog>: focus is trapped and returned, the page behind is inert, Esc closes,
 * and it renders in the top layer. Clicking the backdrop closes it too. No dialog library is shipped.
 */
export function NativeDialog({ open, onOpenChange, title, description, hideTitle = false, closeLabel = 'Close', className, children }: NativeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={() => onOpenChange(false)}
      onClick={(event) => { if (event.target === event.currentTarget) onOpenChange(false) }}
      className={cx('native-dialog bg-white text-ink shadow-2xl', className)}
    >
      {open ? (
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4">
            <div className={cx(hideTitle && 'sr-only')}>
              <h2 id={titleId} className="font-display text-2xl font-semibold">{title}</h2>
              {description ? <p id={descriptionId} className="mt-1 text-slate">{description}</p> : null}
            </div>
            <button type="button" onClick={() => onOpenChange(false)} className="ml-auto grid size-11 shrink-0 place-items-center rounded-full hover:bg-mist" aria-label={closeLabel}>
              <X className="size-5" aria-hidden />
            </button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  )
}
