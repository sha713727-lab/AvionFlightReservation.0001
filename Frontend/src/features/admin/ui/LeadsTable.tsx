'use client'

import { Phone, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/Button'
import { adminFetch, adminRequest, errorMessage } from '../api/adminClient'
import { AdminPageTitle } from './AdminShell'

const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost', 'spam'] as const
type Status = (typeof STATUSES)[number]

type Lead = {
  id: string; status: Status; name: string; phone: string; email: string | null; need: string; message: string | null
  preferredTime: string | null; landingPath: string | null; utmSource: string | null; utmCampaign: string | null; gclid: string | null
  notes: string | null; createdAt: string
}

const TONE: Record<Status, string> = {
  new: 'bg-mist text-royal', contacted: 'bg-gold-soft text-[#8a5f0f]', quoted: 'bg-gold-soft text-[#8a5f0f]',
  won: 'bg-mint-soft text-mint', lost: 'bg-line text-slate', spam: 'bg-danger/10 text-danger',
}

async function fetchLeads(filter: Status | '', cursor: string | null): Promise<{ rows: Lead[]; next: string | null }> {
  const query = new URLSearchParams({ limit: '20', ...(filter ? { status: filter } : {}), ...(cursor ? { cursor } : {}) })
  const body = await adminRequest<Lead[]>(`/admin/leads?${query}`)
  return { rows: body.data ?? [], next: body.page?.nextCursor ?? null }
}

const formatDate = (iso: string) => new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))

export function LeadsTable() {
  const [filter, setFilter] = useState<Status | ''>('')
  const [leads, setLeads] = useState<Lead[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchLeads(filter, null)
      .then((result) => { if (active) { setLeads(result.rows); setCursor(result.next) } })
      .catch((error: unknown) => toast.error(errorMessage(error)))
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [filter])

  async function loadMore() {
    if (!cursor) return
    setLoading(true)
    try {
      const result = await fetchLeads(filter, cursor)
      setLeads((prev) => [...prev, ...result.rows])
      setCursor(result.next)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  async function update(lead: Lead, status: Status) {
    try {
      const saved = await adminFetch<Lead>(`/admin/leads/${lead.id}`, { method: 'PUT', body: { status, notes: lead.notes } })
      setLeads((prev) => prev.map((item) => (item.id === saved.id ? saved : item)))
      toast.success(`Marked ${status}`)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  async function remove(lead: Lead) {
    if (!window.confirm(`Delete lead from ${lead.name}? This cannot be undone.`)) return
    try {
      await adminFetch(`/admin/leads/${lead.id}`, { method: 'DELETE' })
      setLeads((prev) => prev.filter((item) => item.id !== lead.id))
      toast.success('Lead deleted')
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <div>
      <AdminPageTitle title="Leads" description="Callback requests from the website and ad landing pages." />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {(['', ...STATUSES] as const).map((status) => (
          <button key={status || 'all'} type="button" onClick={() => { setLoading(true); setFilter(status) }} aria-pressed={filter === status}
            className={cn('rounded-xl border px-4 py-2 text-sm font-semibold capitalize', filter === status ? 'border-royal bg-royal text-white' : 'border-line bg-white text-slate hover:text-ink')}>
            {status || 'All'}
          </button>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="border-b border-line bg-cloud text-xs uppercase tracking-wider text-mute">
            <tr><th className="p-4">Received</th><th className="p-4">Traveller</th><th className="p-4">Need</th><th className="p-4">Source</th><th className="p-4">Status</th><th className="p-4"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {leads.map((lead) => (
              <tr key={lead.id} className="align-top">
                <td className="p-4 whitespace-nowrap text-slate">{formatDate(lead.createdAt)}</td>
                <td className="p-4">
                  <p className="font-semibold">{lead.name}</p>
                  <a href={`tel:${lead.phone}`} className="mt-1 inline-flex items-center gap-1.5 font-medium text-royal"><Phone className="size-3.5" aria-hidden />{lead.phone}</a>
                  {lead.email ? <p className="text-slate">{lead.email}</p> : null}
                  {lead.preferredTime ? <p className="text-xs text-mute">Best time: {lead.preferredTime}</p> : null}
                </td>
                <td className="max-w-xs p-4"><p className="font-medium capitalize">{lead.need.replace(/-/g, ' ')}</p>{lead.message ? <p className="mt-1 text-slate">{lead.message}</p> : null}</td>
                <td className="p-4 text-slate"><p>{lead.utmSource ?? 'direct'}{lead.utmCampaign ? ` · ${lead.utmCampaign}` : ''}</p><p className="text-xs text-mute">{lead.landingPath}</p>{lead.gclid ? <p className="text-xs text-mint">Google Ads click</p> : null}</td>
                <td className="p-4">
                  <label className="sr-only" htmlFor={`status-${lead.id}`}>Status for {lead.name}</label>
                  <select id={`status-${lead.id}`} value={lead.status} onChange={(e) => void update(lead, e.target.value as Status)}
                    className={cn('rounded-xl border-0 px-3 py-2 font-semibold capitalize', TONE[lead.status])}>
                    {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </td>
                <td className="p-4">
                  <button type="button" aria-label={`Delete lead from ${lead.name}`} onClick={() => void remove(lead)}
                    className="grid size-9 place-items-center rounded-xl text-slate hover:bg-danger/10 hover:text-danger">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && leads.length === 0 ? <p className="p-6 text-slate">No leads for this filter yet.</p> : null}
      </div>
      {cursor ? <Button variant="outline" className="mt-5" disabled={loading} onClick={() => void loadMore()}>Load more</Button> : null}
    </div>
  )
}
