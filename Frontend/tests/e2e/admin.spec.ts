import path from 'node:path'
import type { Page } from '@playwright/test'
import { ADMIN, expect, signIn, test } from './fixtures'

test.describe.configure({ mode: 'serial' })

test.describe('admin', () => {
  let admin: Page
  test.beforeAll(async ({ browser }) => {
    // One sign-in for the whole file keeps the run inside the login rate limit (5 per 15 minutes).
    admin = await browser.newPage()
    await signIn(admin)
  })
  test.afterAll(async () => { await admin.close() })

  test('private pages redirect to login without a session', async ({ page }) => {
    await page.goto('/admin/leads')
    await page.waitForURL('**/admin/login')
    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible()
  })

  test('wrong password shows an error and does not sign in', async ({ page }) => {
    await page.goto('/admin/login')
    await page.fill('#email', ADMIN.email)
    await page.fill('#password', 'definitely-wrong-password')
    await page.click('button[type=submit]')
    await expect(page.getByText(/incorrect/i).first()).toBeVisible()
    await expect(page).toHaveURL(/\/admin\/login/)
  })

  test('media library upload, then pick the file as a blog cover and preview the article', async () => {
    const page = admin
    await page.goto('/admin')
    await page.getByRole('link', { name: 'Media library' }).click()
    const chooser = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Upload image or video' }).click()
    await (await chooser).setFiles(path.resolve('public/images/travel/rail-planning.webp'))
    await expect(page.getByText('rail-planning.webp uploaded')).toBeVisible()

    await page.getByRole('link', { name: 'Blog posts' }).click()
    await page.getByRole('button', { name: 'Edit' }).first().click()
    await page.getByRole('button', { name: /Replace image|Choose image/ }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText('rail-planning.webp').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Preview' }).click()
    await expect(page.locator('.prose-legal h2').first()).toBeVisible()
  })

  test('sign out ends the session; Back does not reveal private pages', async () => {
    const page = admin
    await page.goto('/admin')
    await page.getByRole('link', { name: 'Leads' }).click()
    await page.waitForURL('**/admin/leads')
    await page.getByRole('button', { name: 'Sign out' }).click()
    await page.waitForURL('**/admin/login')
    await page.goBack()
    await page.waitForURL('**/admin/login')
    const me = await page.request.get('/api/v1/admin/auth/me')
    expect(me.status()).toBe(401)
  })
})
