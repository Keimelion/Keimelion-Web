import type { Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  CurrentUserDetailInput,
  ExternalLoginResponseInput,
} from '@keimelion/sdk/schemas'
import { CURRENT_USER_RESPONSE, CURRENT_USER_ROUTE } from './support/api-fixtures'
import { COLOR_SCHEMES, VIEWPORT_BY_THEME } from './support/displays'
import { signInWithStoredSession } from './support/sign-in'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const GOOGLE_AUTHORIZATION_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_LOGIN_ROUTE = 'POST /v1/auth/oauth/google'
const LINK_ROUTE = 'POST /v1/users/me/linked-providers/google'
const UNLINK_ROUTE = 'POST /v1/users/me/linked-providers/google/unlink'
const SET_PASSWORD_ROUTE = 'POST /v1/users/me/set-password'
const PASSWORD = 'a-much-longer-password'
const HTTP_OK = 200
const HTTP_FOUND = 302
const HTTP_CONFLICT = 409
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'

const PASSWORD_USER: CurrentUserDetailInput = CURRENT_USER_RESPONSE.user
const LINKED_USER: CurrentUserDetailInput = { ...PASSWORD_USER, linkedProviders: ['google'] }
const GOOGLE_ONLY_USER: CurrentUserDetailInput = {
  ...LINKED_USER,
  authProvider: 'google',
  hasPassword: false,
}
const PASSWORD_REMOVED_RESPONSE: ExternalLoginResponseInput = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: GOOGLE_ONLY_USER,
  isNewAccount: false,
  isNewlyLinked: true,
  isPasswordRemoved: true,
}

function errorBody(code: string): ApiErrorBodyInput {
  return { message: code, code, metadata: {} }
}

async function answerAsGoogle(page: Page, answer: Record<string, string>): Promise<void> {
  await page.route(`${GOOGLE_AUTHORIZATION_URL}?*`, async (route) => {
    const request = new URL(route.request().url()).searchParams
    const callbackUrl = new URL(request.get('redirect_uri') ?? '')
    callbackUrl.search = new URLSearchParams({
      ...answer,
      state: request.get('state') ?? '',
    }).toString()
    await route.fulfill({ status: HTTP_FOUND, headers: { location: callbackUrl.toString() } })
  })
}

async function openOnMobile(page: Page, row: RegExp): Promise<void> {
  const rowButton = page.getByRole('button', { name: row })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  if (await rowButton.isVisible()) await rowButton.click()
}

async function expectBannerAlignedWithCards(page: Page): Promise<void> {
  const readRightEdge = (selector: string): Promise<number> =>
    page
      .locator(selector)
      .first()
      .evaluate((element) => Math.round(element.getBoundingClientRect().right))
  expect(await readRightEdge('main aside')).toBe(await readRightEdge('#linked-accounts'))
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`

    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(viewport)
    })

    test(`an account without a password sets one at ${size}`, async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await signInWithStoredSession(context, baseURL, GOOGLE_ONLY_USER)
      api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: GOOGLE_ONLY_USER } })
      api.respond(SET_PASSWORD_ROUTE, { status: HTTP_OK, body: { user: LINKED_USER } })
      await page.goto('/profile')
      await openOnMobile(page, /^Login and security/)
      await expectNoAccessibilityViolations(page)

      await page.getByRole('button', { name: 'Set a password' }).click()
      const dialog = page.getByRole('dialog', { name: /Set a password/ })
      await dialog.getByLabel('New password', { exact: true }).fill(PASSWORD)
      await dialog.getByLabel('Confirm the new password').fill(PASSWORD)
      await expectNoAccessibilityViolations(page)
      await dialog.getByRole('button', { name: 'Save' }).click()

      const notice = page.getByRole('complementary', { name: 'Your password is ready' })
      await expect(notice).toBeInViewport()
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(notice).toBeInViewport()
    })

    test(`linking Google comes back to the profile and unlinking asks for the password at ${size}`, async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await signInWithStoredSession(context, baseURL, PASSWORD_USER)
      api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: PASSWORD_USER } })
      api.respond(LINK_ROUTE, { status: HTTP_OK, body: { user: LINKED_USER } })
      await answerAsGoogle(page, { code: 'code' })
      await page.goto('/profile')
      await openOnMobile(page, /^Linked accounts/)

      await page.getByRole('button', { name: 'Link Google' }).click()
      await expect(page.getByRole('heading', { name: 'Linking Google…' })).toBeVisible()
      api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: LINKED_USER } })

      await expect(page).toHaveURL('/profile')
      await expect(page.getByRole('complementary', { name: 'Google is linked' })).toBeInViewport()
      await expectNoAccessibilityViolations(page)

      api.respond(UNLINK_ROUTE, { status: HTTP_OK, body: { user: PASSWORD_USER } })
      await openOnMobile(page, /^Linked accounts/)
      await page.getByRole('button', { name: 'Unlink Google' }).click()
      const dialog = page.getByRole('dialog', { name: 'Unlink Google?' })
      await dialog.getByLabel('Current password').fill(PASSWORD)
      await expectNoAccessibilityViolations(page)
      await dialog.getByRole('button', { name: 'Unlink Google' }).click()

      await expect(page.getByRole('complementary', { name: 'Google is unlinked' })).toBeInViewport()
      await expect(page.getByRole('dialog')).toHaveCount(0)
    })

    test(`a Google account already in use is explained in the section at ${size}`, async ({
      page,
      context,
      baseURL,
      api,
      consoleErrors,
    }) => {
      await signInWithStoredSession(context, baseURL, PASSWORD_USER)
      api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: PASSWORD_USER } })
      api.respond(LINK_ROUTE, { status: HTTP_CONFLICT, body: errorBody('OAUTH_ACCOUNT_IN_USE') })
      await answerAsGoogle(page, { code: 'code' })
      await page.goto('/profile')
      await openOnMobile(page, /^Linked accounts/)
      await page.getByRole('button', { name: 'Link Google' }).click()

      const alert = page.getByRole('alert').filter({ hasText: 'already in use' })
      await expect(alert).toBeInViewport()
      await expect(alert.getByRole('button', { name: 'Choose another account' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
      expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
      consoleErrors.length = 0
    })

    test(`a removed password is explained and leads to a new one at ${size}`, async ({
      page,
      api,
    }) => {
      api.respond(GOOGLE_LOGIN_ROUTE, { status: HTTP_OK, body: PASSWORD_REMOVED_RESPONSE })
      api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: GOOGLE_ONLY_USER } })
      await answerAsGoogle(page, { code: 'code' })
      await page.goto('/auth/login')
      await page.getByRole('button', { name: 'Continue with Google' }).click()

      const banner = page.getByRole('complementary', { name: 'Log in with Google from now on' })
      await expect(banner).toBeVisible()
      await expectNoAccessibilityViolations(page)
      await banner.getByRole('link', { name: 'Set a password' }).click()

      await expect(page.getByRole('dialog', { name: /Set a password/ })).toBeVisible()
      if (colorScheme === 'dark') await expectBannerAlignedWithCards(page)
    })
  })
}
