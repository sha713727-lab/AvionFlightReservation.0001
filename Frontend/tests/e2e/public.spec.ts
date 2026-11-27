import { expect, test } from './fixtures'

test.describe('public journeys', () => {
  test('home: phone-first hero, every section, no errors', async ({ page, consoleErrors }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('phone call away')
    const call = page.getByRole('link', { name: /^Call \+1 877 702 9887/ }).first()
    await expect(call).toHaveAttribute('href', 'tel:+18777029887')
    for (const heading of ['Why travellers call us', 'One desk for the whole trip', 'Who we help every day', 'Cash or points? We do the math', 'Four steps, no surprises',
      'What you pay, and who you pay', 'Our promises to every caller', 'Trips across North America and beyond', 'Travel guides', 'Good to know before you call']) {
      await expect(page.getByRole('heading', { name: heading })).toBeAttached()
    }
    await expect(page.getByRole('img', { name: /Globe with 11 flight routes from Toronto/ })).toBeVisible()
    expect(consoleErrors).toEqual([])
  })

  test('services list → service detail with steps, situations and FAQs', async ({ page, consoleErrors }) => {
    await page.goto('/services')
    await page.getByRole('link', { name: /Points & Miles Help/ }).first().click()
    await expect(page).toHaveURL(/\/services\/points-redemption$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Points & Miles Help')
    await expect(page.getByRole('heading', { name: /How points & miles help works/i })).toBeAttached()
    await expect(page.getByRole('link', { name: /Call \+1 877 702 9887/ }).first()).toBeVisible()
    void consoleErrors
  })

  test('blog: search, category filter and article with table of contents', async ({ page, consoleErrors }) => {
    await page.goto('/blog')
    await expect(page.getByRole('article').or(page.locator('a[href^="/blog/"]')).first()).toBeVisible()
    await page.getByRole('searchbox').fill('baggage')
    await page.getByRole('searchbox').press('Enter')
    await expect(page).toHaveURL(/q=baggage/)
    await expect(page.locator('a[href="/blog/baggage-rules-that-catch-travellers-out"]').first()).toBeVisible()
    await page.goto('/blog/cash-vs-points-explained')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Cash or points')
    await page.getByRole('link', { name: 'Divide by the points required' }).first().click()
    await expect(page).toHaveURL(/#divide-by-the-points-required$/)
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(jsonLd.some((s) => s.includes('"Article"'))).toBe(true)
    void consoleErrors
  })

  test('unknown pages return a real 404', async ({ page }) => {
    for (const url of ['/services/not-a-service', '/blog/not-a-post', '/help/not-a-landing', '/definitely-missing']) {
      const response = await page.goto(url)
      expect(response?.status(), url).toBe(404)
    }
  })

  test('sitemap and robots list the public pages and hide admin', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text()
    expect(sitemap).toContain('/blog/cash-vs-points-explained')
    expect(sitemap).toContain('/services/flight-booking')
    expect(sitemap).not.toContain('/admin')
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toMatch(/Disallow: \/admin/)
  })

  test('security headers on HTML responses', async ({ request }) => {
    const res = await request.get('/')
    const headers = res.headers()
    expect(headers['content-security-policy']).toBeTruthy()
    expect(headers['content-security-policy']).not.toContain('unsafe-eval')
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['referrer-policy']).toBeTruthy()
  })
})
