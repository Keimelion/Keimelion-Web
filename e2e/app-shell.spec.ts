import type { BrowserContext, Page } from '@playwright/test'
import {
  COLOR_SCHEMES,
  DESKTOP_VIEWPORT,
  MOBILE_VIEWPORT,
  VIEWPORT_BY_THEME,
} from './support/displays'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const SIGNED_IN_ROLE = 'user'
const HTTP_NOT_FOUND = 404
const DOCUMENT_NOT_FOUND_ERROR =
  'Failed to load resource: the server responded with a status of 404 (Not Found)'

async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([
    { name: SESSION_COOKIE_NAME, value: SIGNED_IN_ROLE, url: baseURL ?? '' },
  ])
}

async function mainNavigationLinks(page: Page): Promise<string[]> {
  return page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link').allInnerTexts()
}

test.describe('mobile', () => {
  test.use({ viewport: MOBILE_VIEWPORT })

  test('a guest gets the logo, Inspiration and Log in, without a bottom bar', async ({ page }) => {
    await page.goto('/')

    expect(await mainNavigationLinks(page)).toEqual(['Inspiration'])
    await expect(page.getByRole('banner').getByRole('link', { name: 'Log in' })).toBeVisible()
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Browse' })).toBeVisible()
    await expectNoAccessibilityViolations(page)
  })

  test('a signed-in user gets My lists, Browse, Inspiration and Profile, My lists active', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL)
    await page.goto('/lists')

    expect(await mainNavigationLinks(page)).toEqual([
      'My lists',
      'Browse',
      'Inspiration',
      'Profile',
    ])
    await expect(page.getByRole('link', { name: 'My lists' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(page.getByRole('contentinfo')).toBeHidden()
    await expectNoAccessibilityViolations(page)
  })

  test('the invitation page uses the account layout, without the bottom bar', async ({ page }) => {
    await page.goto('/invites/accept')

    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveCount(0)
  })
})

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP_VIEWPORT })

  test('a guest gets the logo, Browse, Inspiration and Log in in the top nav', async ({ page }) => {
    await page.goto('/')

    expect(await mainNavigationLinks(page)).toEqual(['Browse', 'Inspiration'])
    const header = page.getByRole('banner')
    await expect(header.getByRole('link', { name: 'Log in' })).toBeVisible()
    await expect(header.getByRole('link', { name: 'Create my list' })).toHaveCount(0)
  })

  test('a signed-in user gets My lists underlined, no New list and the account link opening the profile', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL)
    await page.goto('/lists')

    expect(await mainNavigationLinks(page)).toEqual(['My lists', 'Browse', 'Inspiration'])
    await expect(page.getByRole('link', { name: 'My lists' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(page.getByRole('banner').getByRole('link', { name: 'New list' })).toHaveCount(0)
    await page.getByRole('link', { name: 'My profile' }).click()
    await expect(page).toHaveURL('/profile')
  })

  test('a signed-in user opening the home page lands on My lists, with the desktop footer', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL)
    await page.goto('/')

    await expect(page).toHaveURL('/lists')
    await expect(page.getByRole('heading', { level: 1, name: 'My lists' })).toBeVisible()
    const footer = page.getByRole('contentinfo')
    await expect(footer).toContainText(/© \d{4} Keimêlion · v\d+\.\d+\.\d+/)
    expect(await footer.getByRole('navigation').getByRole('link').allInnerTexts()).toEqual([
      'Legal information',
    ])
    await expect(footer.getByRole('link', { name: 'Feedback' })).toHaveCount(0)
    await page.goto('/browse')
    await expect(page.getByRole('contentinfo')).toBeVisible()
  })

  test('the footer carries one Legal link, © and the app version', async ({ page }) => {
    await page.goto('/')

    const footer = page.getByRole('contentinfo')
    expect(await footer.getByRole('navigation').getByRole('link').allInnerTexts()).toEqual([
      'Legal information',
    ])
    await expect(footer).toContainText(/© \d{4} Keimêlion · v\d+\.\d+\.\d+/)
  })
})

test('a signed-in user opening the login page goes back to the page they asked for', async ({
  page,
  context,
  baseURL,
}) => {
  await signIn(context, baseURL)
  await page.goto('/auth/login?next=%2Flists%3Ftab%3Dshared')

  await expect(page).toHaveURL('/lists?tab=shared')
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`404 in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    test(`an unknown route shows the lost parcel at ${String(viewport.width)} px`, async ({
      page,
      consoleErrors,
    }) => {
      await page.setViewportSize(viewport)
      const response = await page.goto('/this-page-does-not-exist')

      expect(response?.status()).toBe(HTTP_NOT_FOUND)
      await expect(
        page.getByRole('heading', { level: 1, name: "This page doesn't exist" }),
      ).toBeVisible()
      await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible()
      await expect(page.getByRole('link', { name: 'Create my list' }).last()).toBeVisible()
      await expect(page).toHaveTitle('Page not found · Keimelion')
      await expectNoAccessibilityViolations(page)
      expect(consoleErrors).toEqual([DOCUMENT_NOT_FOUND_ERROR])
      consoleErrors.length = 0
    })
  })
}

test('a signed-in user goes back to My lists from the 404', async ({
  page,
  context,
  baseURL,
  consoleErrors,
}) => {
  await signIn(context, baseURL)
  await page.goto('/l/this-list-does-not-exist')

  await expect(page.getByRole('link', { name: 'Back to home' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Back to my lists' }).click()
  await expect(page).toHaveURL('/lists')
  expect(consoleErrors).toEqual([DOCUMENT_NOT_FOUND_ERROR])
  consoleErrors.length = 0
})

const NOT_FOUND_PATHS = [
  '/nope',
  '/xx/browse',
  '/lists/not-a-list-id',
  '/l/nope',
  '/unknown/deep/path',
]

for (const path of NOT_FOUND_PATHS) {
  test(`the 404 at ${path} shows the site header once`, async ({
    page,
    context,
    baseURL,
    consoleErrors,
  }) => {
    await signIn(context, baseURL)
    await page.goto(path)

    await expect(
      page.getByRole('heading', { level: 1, name: "This page doesn't exist" }),
    ).toBeVisible()
    await expect(page.locator('[data-site-header]:visible')).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Feedback' })).toHaveCount(1)
    expect(consoleErrors.filter((error) => error !== DOCUMENT_NOT_FOUND_ERROR)).toEqual([])
    consoleErrors.length = 0
  })
}
