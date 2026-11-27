'use client'

import { Loader2, LockKeyhole } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { TextField } from '@/shared/ui/fields'
import { Button } from '@/shared/ui/Button'
import { AdminApiError, adminFetch } from '../api/adminClient'

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    try {
      await adminFetch('/admin/auth/login', { method: 'POST', body: { email: email.trim(), password } })
      router.replace('/admin')
    } catch (caught) {
      setError(caught instanceof AdminApiError && caught.status === 429
        ? 'Too many attempts. Please wait a few minutes.'
        : caught instanceof AdminApiError && caught.issues[0] ? caught.issues[0].message : 'Sign-in failed. Please try again.')
      setPending(false)
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-5">
      <form onSubmit={onSubmit} noValidate className="w-full max-w-md rounded-[1.75rem] bg-white p-8 shadow-lift md:p-10">
        <div className="flex items-center gap-3">
          <Image src="/brand/logo-light.webp" alt="" width={140} height={65} className="h-12 w-auto object-contain" />
          <div><h1 className="text-2xl">Admin sign in</h1><p className="text-sm text-slate">Content and leads</p></div>
        </div>
        <div className="mt-8 grid gap-4">
          <TextField id="email" label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <TextField id="password" label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error ? <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{error}</p> : null}
          <Button type="submit" size="lg" disabled={pending || !email || !password}>
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <LockKeyhole className="size-5" aria-hidden />}
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </div>
      </form>
    </main>
  )
}
