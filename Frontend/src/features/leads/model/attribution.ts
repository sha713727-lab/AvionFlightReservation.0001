const STORAGE_KEY = 'avio-attribution'
type Field = 'utm_source' | 'utm_medium' | 'utm_campaign' | 'utm_term' | 'gclid'

export type Attribution = {
  landingPath: string | null
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmTerm: string | null
  gclid: string | null
}

const EMPTY: Attribution = { landingPath: null, utmSource: null, utmMedium: null, utmCampaign: null, utmTerm: null, gclid: null }

function safeStorage(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

/** Stores ad attribution from the first page of the visit so a later form submit keeps it. */
export function captureAttribution(): void {
  const storage = safeStorage()
  if (!storage || storage.getItem(STORAGE_KEY)) return
  const params = new URLSearchParams(window.location.search)
  const value = (key: Field) => params.get(key)?.slice(0, 150) ?? null
  const data: Attribution = {
    landingPath: window.location.pathname.slice(0, 200),
    utmSource: value('utm_source'),
    utmMedium: value('utm_medium'),
    utmCampaign: value('utm_campaign'),
    utmTerm: value('utm_term'),
    gclid: value('gclid'),
  }
  storage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function readAttribution(): Attribution {
  const raw = safeStorage()?.getItem(STORAGE_KEY)
  if (!raw) return { ...EMPTY, landingPath: window.location.pathname }
  try {
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<Attribution>) }
  } catch {
    return { ...EMPTY, landingPath: window.location.pathname }
  }
}
