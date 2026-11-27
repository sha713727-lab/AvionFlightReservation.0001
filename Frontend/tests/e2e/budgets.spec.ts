import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { kib, measurePage, REGULAR_MOBILE, SLOW_MOBILE, type Vitals } from './measure'

/** Performance budgets from the frontend rules, on a 390×844 phone with a cold cache (median of 3 runs). */
const ROUTES = ['/', '/services/flight-booking', '/blog', '/blog/cash-vs-points-explained', '/help/points-redemption', '/contact']
const BUDGET = { cssKib: 40, fontKib: 80, totalKib: 500, lcpImageKib: 120, lcpMs: 2500, cls: 0.1, slowFcpMs: 3000, slowLcpMs: 5000 }
const median = (runs: Vitals[], key: 'lcp' | 'cls' | 'fcp') => [...runs].sort((a, b) => a[key] - b[key])[Math.floor(runs.length / 2)]?.[key] ?? Infinity

test.skip(({ browserName }) => browserName !== 'chromium', 'CDP throttling is Chromium-only')

test('initial route JS ≤ 150 KiB on every public route', () => {
  const base = test.info().project.use.baseURL ?? 'http://localhost:3100'
  const output = execFileSync(process.execPath, [path.resolve('../scripts/measure-initial-js.mjs'), base], { encoding: 'utf8' })
  console.log(output)
  expect(output).not.toContain('FAIL')
})

for (const route of ROUTES) {
  test(`budgets: ${route}`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const url = `${baseURL ?? 'http://localhost:3100'}${route}`
    const { weights } = await measurePage(browser, url, null)
    const regular: Vitals[] = []
    for (let i = 0; i < 3; i++) regular.push((await measurePage(browser, url, REGULAR_MOBILE)).vitals)
    const slow = (await measurePage(browser, url, SLOW_MOBILE)).vitals
    const summary = `${route}: CSS ${kib(weights.css)} | fonts ${kib(weights.font)} | total ${kib(weights.total)} KiB | LCP image ${kib(weights.lcpImage)} KiB | `
      + `LCP ${Math.round(median(regular, 'lcp'))}ms CLS ${median(regular, 'cls').toFixed(3)} | slow FCP ${Math.round(slow.fcp)}ms LCP ${Math.round(slow.lcp)}ms`
    console.log(summary)
    expect.soft(kib(weights.css), 'CSS').toBeLessThanOrEqual(BUDGET.cssKib)
    expect.soft(kib(weights.font), 'fonts').toBeLessThanOrEqual(BUDGET.fontKib)
    expect.soft(kib(weights.total), 'total transfer').toBeLessThanOrEqual(BUDGET.totalKib)
    expect.soft(kib(weights.lcpImage), 'LCP image').toBeLessThanOrEqual(BUDGET.lcpImageKib)
    expect.soft(median(regular, 'lcp'), 'LCP (regular mobile)').toBeLessThanOrEqual(BUDGET.lcpMs)
    expect.soft(median(regular, 'cls'), 'CLS').toBeLessThanOrEqual(BUDGET.cls)
    expect.soft(slow.fcp, 'main content (slow mobile)').toBeLessThanOrEqual(BUDGET.slowFcpMs)
    expect.soft(slow.lcp, 'LCP (slow mobile)').toBeLessThanOrEqual(BUDGET.slowLcpMs)
  })
}
