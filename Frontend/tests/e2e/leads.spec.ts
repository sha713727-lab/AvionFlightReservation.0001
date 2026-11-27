import pg from 'pg'
import { expect, test } from './fixtures'

const LANDING = '/help/points-redemption?utm_source=google&utm_medium=cpc&utm_campaign=e2e-points&gclid=e2e-gclid'

test.describe('callback request (secondary path)', () => {
  test('validation errors, then a successful request with a reference', async ({ page, consoleErrors }) => {
    await page.goto(LANDING)
    await page.getByRole('button', { name: /Prefer a callback/ }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('link', { name: /Call \+1 877 702 9887/ })).toBeVisible()
    await dialog.locator('button[type=submit]').click()
    await expect(dialog.getByText('Enter your name')).toBeVisible()
    await expect(page.locator('#landing-points-redemption-name')).toHaveAttribute('aria-invalid', 'true')

    const phone = `(437) 555-${String(Date.now()).slice(-4)}`
    await page.fill('#landing-points-redemption-name', 'E2E Traveller')
    await page.fill('#landing-points-redemption-phone', phone)
    await dialog.locator('input[type=checkbox]').check()
    // Double click: the form and the API must still produce one request.
    await dialog.locator('button[type=submit]').dblclick()
    await expect(dialog.getByText('Request received')).toBeVisible()
    await expect(dialog.getByText(/AV-[0-9A-F]{8}/)).toBeVisible()
    await expect(dialog.getByText('Request received')).toHaveCount(1)
    if (process.env.E2E_DATABASE_URL) {
      const db = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL })
      await db.connect()
      const digits = `+1${phone.replace(/\D/g, '')}`
      const rows = await db.query<{ n: number; campaign: string }>('SELECT count(*)::int AS n, max(utm_campaign) AS campaign FROM leads WHERE phone = $1', [digits])
      await db.end()
      expect(rows.rows[0]?.n, 'double click stored one lead').toBe(1)
      expect(rows.rows[0]?.campaign, 'ad attribution kept').toBe('e2e-points')
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    expect(consoleErrors).toEqual([])
  })
})
