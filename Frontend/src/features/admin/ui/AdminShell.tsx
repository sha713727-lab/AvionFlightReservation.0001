'use client'

import { BarChart3, FileText, Globe2, Handshake, HelpCircle, Images, Inbox, KeyRound, LayoutTemplate, Loader2, LogOut, Megaphone, Newspaper, Settings, Sparkles, Star } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { adminFetch, UNAUTHORIZED_EVENT } from '../api/adminClient'

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: BarChart3 },
  { href: '/admin/leads', label: 'Leads', icon: Inbox },
  { href: '/admin/content', label: 'Page content', icon: LayoutTemplate },
  { href: '/admin/media', label: 'Media library', icon: Images },
  { href: '/admin/services', label: 'Services', icon: Sparkles },
  { href: '/admin/posts', label: 'Blog posts', icon: Newspaper },
  { href: '/admin/landing-pages', label: 'Ad landing pages', icon: Megaphone },
  { href: '/admin/destinations', label: 'Destinations', icon: Globe2 },
  { href: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
  { href: '/admin/partners', label: 'Partners', icon: Handshake },
  { href: '/admin/legal', label: 'Policies', icon: FileText },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/security', label: 'Security', icon: KeyRound },
] as const

/** Session-guarded admin frame. The API enforces auth on every call; this only avoids flashing private UI. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    const toLogin = () => router.replace('/admin/login')
    window.addEventListener(UNAUTHORIZED_EVENT, toLogin)
    adminFetch<{ email: string }>('/admin/auth/me').then((me) => setEmail(me.email)).catch(() => undefined)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, toLogin)
  }, [router])

  async function logout() {
    await adminFetch('/admin/auth/logout', { method: 'POST' }).catch(() => undefined)
    router.replace('/admin/login')
  }

  if (!email) {
    return <div className="grid min-h-dvh place-items-center"><Loader2 className="size-8 animate-spin text-royal" aria-label="Loading" /></div>
  }

  return (
    <div className="min-h-dvh bg-cloud lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="border-b border-line bg-ink text-white lg:sticky lg:top-0 lg:h-dvh lg:border-b-0">
        <div className="flex h-full flex-col overflow-y-auto p-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image src="/brand/logo-dark.webp" alt="" width={140} height={65} className="h-9 w-auto object-contain" />
            <span className="font-display text-lg font-semibold">Admin</span>
          </Link>
          <nav aria-label="Admin" className="mt-8 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === '/admin' ? pathname === href : pathname.startsWith(href)
              return (
                <Link key={href} href={href} aria-current={active ? 'page' : undefined}
                  className={cn('flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                    active ? 'bg-white/12 text-white' : 'text-white/65 hover:bg-white/8 hover:text-white')}>
                  <Icon className="size-[1.1rem]" aria-hidden />{label}
                </Link>
              )
            })}
          </nav>
          <div className="mt-auto hidden border-t border-white/10 pt-4 lg:block">
            <p className="truncate text-sm text-white/60">{email}</p>
            <button type="button" onClick={logout} className="mt-3 flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
              <LogOut className="size-4" aria-hidden />Sign out
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-10">{children}</main>
    </div>
  )
}

export function AdminPageTitle({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="text-3xl">{title}</h1>
        {description ? <p className="mt-1 text-slate">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}
