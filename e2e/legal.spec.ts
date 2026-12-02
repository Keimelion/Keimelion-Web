import type { Page } from '@playwright/test'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_NOT_FOUND = 404
const DOCUMENT_NOT_FOUND_ERROR =
  'Failed to load resource: the server responded with a status of 404 (Not Found)'

const LEGAL_PAGE_TITLES = ['Legal notice', 'Terms of use', 'Privacy', 'Affiliate links', 'Cookies']

const STRICTLY_NECESSARY_COOKIES = ['keimelion_web_session', 'keimelion_locale']
const STRICTLY_NECESSARY_STORAGE_KEYS = [
  'keimelion_access_token',
  'keimelion_refresh_token',
  'keimelion_user',
  'keimelion_email_not_verified',
  'keimelion_account_banned',
  'keimelion.locale',
  'theme',
  'keimelion_reservations',
  'keimelion_pending_invite',
  'keimelion_extension_tip_seen',
  'keimelion_extension_tile_dismissed',
  'keimelion_grace_banner_dismissed',
]
const STRICTLY_NECESSARY_STORAGE_PREFIXES = [
  'keimelion_countdown_flip:',
  'keimelion_countdown_celebrated:',
]

function isStrictlyNecessaryStorageKey(key: string): boolean {
  return (
    STRICTLY_NECESSARY_STORAGE_KEYS.includes(key) ||
    STRICTLY_NECESSARY_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix))
  )
}

async function readBrowserStorageKeys(page: Page): Promise<string[]> {
  return page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)])
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('on mobile, /legal lists the five pages and chips switch pages', async ({ page }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await page.goto('/legal')

      await expect(page.getByRole('heading', { level: 1, name: 'Legal' })).toBeVisible()
      const index = page.getByRole('navigation', { name: 'Legal pages' })
      for (const title of LEGAL_PAGE_TITLES) {
        await expect(index.getByRole('link', { name: new RegExp(title) })).toBeVisible()
      }
      await expectNoAccessibilityViolations(page)

      await index.getByRole('link', { name: /Privacy/ }).click()
      await expect(page).toHaveURL('/legal/privacy')
      await expect(page.getByRole('heading', { level: 2, name: 'Privacy' })).toBeVisible()
      await expect(page.getByRole('complementary', { name: 'in short' })).toBeVisible()
      const chips = page.getByRole('navigation', { name: 'Legal pages' })
      await expect(chips.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
        'aria-current',
        'page',
      )
      await expectNoAccessibilityViolations(page)

      await chips.getByRole('link', { name: 'Cookies' }).click()
      await expect(page).toHaveURL('/legal/cookies')
      await expect(page.getByRole('heading', { level: 2, name: 'Cookies' })).toBeVisible()
      await expect(page.getByRole('heading', { level: 2, name: 'Privacy' })).toBeHidden()

      await page.getByRole('link', { name: 'Legal', exact: true }).click()
      await expect(page).toHaveURL('/legal')
    })

    test('on desktop, /legal is one page with a sticky menu that follows the reading', async ({
      page,
    }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      await page.goto('/legal/cookies')

      const menu = page.getByRole('navigation', { name: 'Legal pages' })
      await expect(menu.getByRole('link', { name: 'Cookies' })).toHaveAttribute(
        'aria-current',
        'location',
      )
      await expect(page.getByRole('heading', { level: 2, name: 'Cookies' })).toBeInViewport()
      await expect(menu.getByText('A question?')).toBeVisible()
      await expect(page.getByRole('complementary', { name: 'in short' })).toHaveCount(
        LEGAL_PAGE_TITLES.length,
      )
      await expectNoAccessibilityViolations(page)

      await menu.getByRole('link', { name: 'Terms of use' }).click()
      await expect(page.getByRole('heading', { level: 2, name: 'Terms of use' })).toBeInViewport()
      await expect(menu.getByRole('link', { name: 'Terms of use' })).toHaveAttribute(
        'aria-current',
        'location',
      )
    })

    test('sign-up opens the privacy policy in a sheet', async ({ page }) => {
      await page.goto('/auth/signup')

      await page.getByRole('link', { name: 'Privacy policy' }).click()

      const sheet = page.getByRole('dialog', { name: 'Privacy' })
      await expect(sheet.getByRole('complementary', { name: 'in short' })).toBeVisible()
      await expect(sheet.getByRole('heading', { name: 'What we collect' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })
  })
}

test('an unknown legal page is a 404', async ({ page, consoleErrors }) => {
  const response = await page.goto('/legal/imprint')

  expect(response?.status()).toBe(HTTP_NOT_FOUND)
  expect(consoleErrors).toEqual([DOCUMENT_NOT_FOUND_ERROR])
  consoleErrors.length = 0
})

test('a guest browsing public pages only gets strictly necessary storage', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Select language' }).click()
  await page.getByRole('menuitem', { name: 'Français' }).click()
  await page.goto('/legal/cookies')
  await expect(page.getByRole('heading', { level: 2, name: 'Cookies' })).toBeVisible()

  const cookieNames = (await context.cookies()).map((cookie) => cookie.name)
  expect(cookieNames.every((name) => STRICTLY_NECESSARY_COOKIES.includes(name))).toBe(true)
  const storageKeys = await readBrowserStorageKeys(page)
  expect(storageKeys.filter((key) => !isStrictlyNecessaryStorageKey(key))).toEqual([])
})
