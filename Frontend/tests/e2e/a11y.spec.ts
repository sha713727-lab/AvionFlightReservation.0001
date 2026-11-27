import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'

/** WCAG 2.2 AA checks with axe-core (zero violations allowed) plus keyboard behaviour the scanner cannot judge. */
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const ROUTES = ['/', '/services', '/services/points-redemption', '/blog', '/blog/cash-vs-points-explained', '/help/points-redemption', '/contact', '/about', '/service-fees', '/admin/login']

type AxeResult = { violations: { id: string; impact: string; help: string; nodes: { target: string[] }[] }[] }

async function scan(page: Page): Promise<AxeResult['violations']> {
  // Let entrance animations finish so contrast is measured on the final colours.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(400)
  await page.addScriptTag({ content: axeSource })
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: Document, opts: object) => Promise<AxeResult> } }).axe
    return axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })
  })
  return result.violations
}

for (const route of ROUTES) {
  for (const width of [1440, 390]) {
    test(`axe: ${route} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(route)
      const violations = await scan(page)
      const report = violations.map((v) => `${v.impact} ${v.id}: ${v.help} → ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)
      expect(report, `accessibility violations on ${route}`).toEqual([])
    })
  }
}

test('keyboard: every interactive element on the home page shows a visible focus ring', async ({ page }) => {
  await page.goto('/')
  const missing: string[] = []
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      if (!el || el === document.body) return null
      const style = getComputedStyle(el)
      const visible = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 || style.boxShadow !== 'none'
      return { visible, label: `${el.tagName.toLowerCase()} ${el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 40) ?? ''}` }
    })
    if (info && !info.visible) missing.push(info.label)
  }
  expect(missing).toEqual([])
})

test('keyboard: callback dialog traps focus, closes with Escape and returns focus', async ({ page }) => {
  await page.goto('/help/points-redemption')
  const trigger = page.getByRole('button', { name: /Prefer a callback/ }).first()
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Request a callback' })
  await expect(dialog).toBeVisible()
  // A native modal makes the page behind it inert: Tab cycles through the dialog and may visit the browser's own
  // UI (activeElement = body), but must never land on page content behind the dialog.
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab')
    const where = await page.evaluate(() => {
      const el = document.activeElement
      return !el || el === document.body ? 'browser' : el.closest('dialog') ? 'dialog' : 'page'
    })
    expect(where).not.toBe('page')
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('zoom: 200% text zoom at 1280px keeps the layout without horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 900 })
  for (const route of ['/', '/services/flight-booking', '/blog/cash-vs-points-explained']) {
    await page.goto(route)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), route).toBeLessThanOrEqual(0)
  }
})
