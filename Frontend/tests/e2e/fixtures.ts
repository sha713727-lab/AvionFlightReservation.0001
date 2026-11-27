import { expect, test as base } from '@playwright/test'

export const ADMIN = { email: process.env.E2E_ADMIN_EMAIL ?? 'admin@avionflightreservation.local', password: process.env.E2E_ADMIN_PASSWORD ?? '' }

/** Fails any test whose page throws or logs a console error. */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`) })
    await use(errors)
    expect(errors, 'no console or page errors').toEqual([])
  },
})

export { expect }

export async function signIn(page: import('@playwright/test').Page) {
  if (!ADMIN.password) throw new Error('Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD (the seeded admin) to run admin tests.')
  await page.goto('/admin/login')
  await page.fill('#email', ADMIN.email)
  await page.fill('#password', ADMIN.password)
  await page.click('button[type=submit]')
  await page.waitForURL('**/admin')
}
