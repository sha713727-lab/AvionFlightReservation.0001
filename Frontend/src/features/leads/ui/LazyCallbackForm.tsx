'use client'

import dynamic from 'next/dynamic'
import { Loader2 } from '@/shared/ui/icons'

/**
 * The callback form for pages where it sits inline (contact). It loads right after first paint so the phone-first
 * content renders with the smallest possible bundle; the placeholder reserves the form's height (no layout shift).
 */
export const LazyCallbackForm = dynamic(() => import('./CallbackForm').then((module) => module.CallbackForm), {
  ssr: false,
  loading: () => (
    <div className="grid min-h-[34rem] place-items-center sm:min-h-[27rem]" role="status">
      <Loader2 className="size-7 animate-spin text-royal" aria-hidden />
      <span className="sr-only">Loading the callback form</span>
    </div>
  ),
})
