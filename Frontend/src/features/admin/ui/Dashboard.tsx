'use client'

import { Inbox, PhoneCall, Trophy, XCircle } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { adminFetch, errorMessage } from '../api/adminClient'
import { AdminPageTitle } from './AdminShell'

type DashboardData = {
  byStatus: { status: string; count: number }[]
  byDay: { day: string; count: number }[]
  bySource: { source: string; count: number }[]
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  useEffect(() => { adminFetch<DashboardData>('/admin/dashboard').then(setData).catch((e: unknown) => toast.error(errorMessage(e))) }, [])
  if (!data) return <p className="text-slate">Loading…</p>

  const count = (status: string) => data.byStatus.find((row) => row.status === status)?.count ?? 0
  const total = data.byStatus.reduce((sum, row) => sum + row.count, 0)
  const stats = [
    { label: 'New leads', value: count('new'), icon: Inbox, tone: 'bg-mist text-royal' },
    { label: 'Contacted', value: count('contacted') + count('quoted'), icon: PhoneCall, tone: 'bg-gold-soft text-[#9a6b12]' },
    { label: 'Won', value: count('won'), icon: Trophy, tone: 'bg-mint-soft text-mint' },
    { label: 'Lost / spam', value: count('lost') + count('spam'), icon: XCircle, tone: 'bg-danger/10 text-danger' },
  ]
  const max = Math.max(1, ...data.byDay.map((d) => d.count))
  const conversion = total ? Math.round((count('won') / total) * 100) : 0

  return (
    <div>
      <AdminPageTitle title="Dashboard" description={`${total} leads in total · ${conversion}% marked won`}
        action={<Link href="/admin/leads" className="font-semibold text-royal hover:underline">Open leads →</Link>} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <li key={label} className="card flex items-center gap-4 p-5">
            <span className={`grid size-12 place-items-center rounded-2xl ${tone}`}><Icon className="size-6" aria-hidden /></span>
            <span><span className="block font-display text-3xl font-semibold">{value}</span><span className="text-sm text-slate">{label}</span></span>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-6" aria-labelledby="leads-chart">
          <h2 id="leads-chart" className="text-lg">Leads, last 14 days</h2>
          <div className="mt-6 flex h-48 items-end gap-2" role="img" aria-label={`Daily leads: ${data.byDay.map((d) => `${d.day} ${d.count}`).join(', ')}`}>
            {data.byDay.map((day) => (
              <div key={day.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold text-slate">{day.count || ''}</span>
                <div className="w-full rounded-t-lg bg-gradient-to-t from-royal to-sky" style={{ height: `${Math.max(4, (day.count / max) * 100)}%`, opacity: day.count ? 1 : 0.25 }} />
                <span className="text-[10px] text-mute">{day.day.slice(8)}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-6" aria-labelledby="sources">
          <h2 id="sources" className="text-lg">Top sources, 30 days</h2>
          {data.bySource.length === 0 ? <p className="mt-4 text-slate">No leads yet.</p> : (
            <ul className="mt-5 space-y-3">
              {data.bySource.map((row) => (
                <li key={row.source}>
                  <div className="flex justify-between text-sm font-medium"><span>{row.source}</span><span>{row.count}</span></div>
                  <div className="mt-1.5 h-2 rounded-full bg-mist"><div className="h-full rounded-full bg-royal" style={{ width: `${(row.count / Math.max(1, total)) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
