import Link from 'next/link'
import { ServiceIllustration } from '@/shared/illustrations/ServiceIllustration'
import { buttonVariants } from '@/shared/ui/buttonVariants'

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-cloud px-6 text-center">
      <div className="max-w-md">
        <div className="mx-auto w-40"><ServiceIllustration name="planning" /></div>
        <h1 className="mt-6 text-4xl">This page took a different route</h1>
        <p className="mt-3 text-slate">The page you were looking for is not here. Let us get you back on track.</p>
        <Link href="/" className={`${buttonVariants({ size: 'lg' })} mt-8`}>Back to home</Link>
      </div>
    </main>
  )
}
