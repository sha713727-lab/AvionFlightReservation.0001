import { expect, test } from './fixtures'

const PAGES = ['/', '/services', '/services/flight-booking', '/blog', '/blog/cash-vs-points-explained', '/help/points-redemption', '/contact', '/about']

test.describe('mobile', () => {
  for (const width of [390, 360]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      for (const url of PAGES) {
        await page.goto(url)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        expect(overflow, url).toBeLessThanOrEqual(0)
      }
    })
  }

  test('header fits the screen: menu button fully visible, header call button hidden on phones', async ({ page }) => {
    for (const url of ['/', '/help/points-redemption']) {
      await page.goto(url)
      const viewport = page.viewportSize()
      if (url === '/') {
        // Landing pages have no menu by design; the site header does.
        const box = await page.getByRole('button', { name: 'Open menu' }).boundingBox()
        expect(box, 'menu button rendered').not.toBeNull()
        expect((box?.x ?? 0) + (box?.width ?? 0), 'menu button inside viewport').toBeLessThanOrEqual(viewport?.width ?? 0)
      }
      const headerCall = page.locator('header a[href^="tel:"]')
      for (const link of await headerCall.all()) await expect(link).toBeHidden()
    }
  })

  test('call bar is always reachable and the menu opens and closes by keyboard', async ({ page, consoleErrors }) => {
    await page.goto('/')
    await expect(page.getByRole('complementary', { name: 'Mobile call bar' }).getByRole('link', { name: /Call/ })).toBeVisible()
    await page.getByRole('button', { name: 'Open menu' }).click()
    const menu = page.getByRole('dialog')
    await expect(menu.getByRole('link', { name: 'Guides' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    void consoleErrors
  })
})
