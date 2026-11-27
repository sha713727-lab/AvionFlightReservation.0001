'use client'

import { cx } from '@/shared/lib/cx'
import { buttonVariants } from '@/shared/ui/buttonVariants'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-cloud px-6 text-center">
      <div className="max-w-md">
        <h1 className="text-4xl">We could not load this page</h1>
        <p className="mt-3 text-slate">Something went wrong on our side. Please try again in a moment.</p>
        <button type="button" className={cx(buttonVariants({ size: 'lg' }), 'mt-8')} onClick={reset}>Try again</button>
      </div>
    </main>
  )
}
