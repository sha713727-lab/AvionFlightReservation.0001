import type { Browser, CDPSession, Page } from '@playwright/test'

export type Weights = { js: number; css: number; font: number; image: number; doc: number; total: number; lcpImage: number }
export type Vitals = { lcp: number; cls: number; fcp: number; lcpUrl: string }

/** Lab profile from the rules: 1.6 Mbps down / 750 Kbps up, 150 ms RTT, 4× CPU slowdown. */
export const REGULAR_MOBILE = { download: (1.6 * 1024 * 1024) / 8, upload: (750 * 1024) / 8, latency: 150, cpu: 4 }
/** Slow lab: 400 Kbps, 400 ms RTT, 4× CPU. */
export const SLOW_MOBILE = { download: (400 * 1024) / 8, upload: (400 * 1024) / 8, latency: 400, cpu: 4 }
export type Profile = typeof REGULAR_MOBILE

async function throttle(cdp: CDPSession, profile = REGULAR_MOBILE) {
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: profile.latency, downloadThroughput: profile.download, uploadThroughput: profile.upload })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu })
}

/** Loads a URL on a fresh 390×844 mobile page and returns compressed bytes per type plus LCP/CLS. */
export async function measurePage(browser: Browser, url: string, profile: Profile | null): Promise<{ weights: Weights; vitals: Vitals }> {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
  const page: Page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  if (profile) await throttle(cdp, profile)
  else { await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true }) }
  const types = new Map<string, string>()
  const urls = new Map<string, string>()
  const weights: Weights = { js: 0, css: 0, font: 0, image: 0, doc: 0, total: 0, lcpImage: 0 }
  const bytesByUrl = new Map<string, number>()
  cdp.on('Network.responseReceived', (e: { requestId: string; type: string; response: { url: string } }) => { types.set(e.requestId, e.type); urls.set(e.requestId, e.response.url) })
  cdp.on('Network.loadingFinished', (e: { requestId: string; encodedDataLength: number }) => {
    const type = types.get(e.requestId) ?? 'Other'
    const bytes = e.encodedDataLength
    bytesByUrl.set(urls.get(e.requestId) ?? '', bytes)
    weights.total += bytes
    if (type === 'Script') weights.js += bytes
    else if (type === 'Stylesheet') weights.css += bytes
    else if (type === 'Font') weights.font += bytes
    else if (type === 'Image') weights.image += bytes
    else if (type === 'Document' || type === 'Fetch') weights.doc += bytes
  })
  await page.addInitScript(() => {
    const w = window as unknown as { __lcp: { t: number; url: string }; __cls: number }
    w.__lcp = { t: 0, url: '' }
    w.__cls = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { url?: string })[]) w.__lcp = { t: entry.startTime, url: entry.url ?? '' }
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) w.__cls += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.goto(url, { waitUntil: 'load', timeout: 120_000 })
  await page.waitForTimeout(profile ? 4000 : 1500)
  const vitals = await page.evaluate(() => {
    const w = window as unknown as { __lcp: { t: number; url: string }; __cls: number }
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
    return { lcp: w.__lcp.t, cls: w.__cls, fcp, lcpUrl: w.__lcp.url }
  })
  if (vitals.lcpUrl) weights.lcpImage = [...bytesByUrl].find(([u]) => u === vitals.lcpUrl)?.[1] ?? 0
  await context.close()
  return { weights, vitals }
}

export const kib = (bytes: number) => Math.round((bytes / 1024) * 10) / 10
