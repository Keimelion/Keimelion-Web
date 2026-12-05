import type { BrowserContext } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  UsersListReservationsResponseInput,
  UsersUpdateProfileResponseInput,
} from '@keimelion/sdk/schemas'
import {
  CURRENT_USER_RESPONSE,
  CURRENT_USER_ROUTE,
  MY_RESERVATIONS_ROUTE,
} from './support/api-fixtures'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_SERVER_ERROR = 500
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const UPDATE_PROFILE_ROUTE = 'PATCH /v1/users/me'

const THREE_RESERVATIONS_RESPONSE: UsersListReservationsResponseInput = {
  items: [],
  pagination: { page: 1, limit: 1, total: 3, totalPages: 3 },
}

const NEWS_ON_RESPONSE: UsersUpdateProfileResponseInput = {
  user: {
    ...CURRENT_USER_RESPONSE.user,
    isMarketingOptedIn: true,
    emailPreferences: { news: true, giftReserved: false },
  },
}

const GIFT_RESERVED_ON_RESPONSE: UsersUpdateProfileResponseInput = {
  user: {
    ...CURRENT_USER_RESPONSE.user,
    emailPreferences: { news: false, giftReserved: true },
  },
}

const RENAMED_ACCOUNT_RESPONSE: UsersUpdateProfileResponseInput = {
  user: { ...CURRENT_USER_RESPONSE.user, firstName: 'Zoé', lastName: 'Dupont' },
}

const FRENCH_ACCOUNT_RESPONSE: UsersUpdateProfileResponseInput = {
  user: { ...CURRENT_USER_RESPONSE.user, locale: 'fr' },
}

const SERVER_ERROR_BODY: ApiErrorBodyInput = {
  message: 'Internal error',
  code: 'INTERNAL_ERROR',
  metadata: {},
}

async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
}

function expectOnlyFailedResourceErrors(consoleErrors: string[]): void {
  expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
  consoleErrors.length = 0
}

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the mobile profile groups its entries and opens the appearance sheet', async ({
      page,
      api,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      api.respond(MY_RESERVATIONS_ROUTE, { status: HTTP_OK, body: THREE_RESERVATIONS_RESPONSE })
      await page.goto('/profile')

      await expect(page.getByRole('heading', { level: 1, name: 'Léa Martin' })).toBeVisible()
      await expect(page.getByText('3 gifts reserved')).toBeVisible()
      await expect(
        page.getByRole('link', { name: /Emails\s*News off · Gift reserved off/ }),
      ).toBeVisible()
      await expect(page.getByRole('link', { name: 'Delete my account' })).toBeVisible()
      await expectNoAccessibilityViolations(page)

      await page.getByRole('button', { name: /Appearance\s*System/ }).click()
      const sheet = page.getByRole('dialog', { name: 'Appearance' })
      await expect(sheet.getByRole('radio', { name: 'System' })).toBeChecked()
      await expectNoAccessibilityViolations(page)
    })

    test('the desktop profile is one page with a sticky section menu', async ({ page }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      await page.goto('/profile')

      const menu = page.getByRole('navigation', { name: 'Profile sections' })
      await expect(menu.getByRole('link', { name: 'Personal info' })).toHaveAttribute(
        'aria-current',
        'location',
      )
      await expect(page.getByText('No gift reserved yet')).toBeVisible()
      await expectNoAccessibilityViolations(page)

      await menu.getByRole('link', { name: 'Privacy' }).click()
      await expect(page).toHaveURL(/#privacy$/)
      await expect(menu.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
        'aria-current',
        'location',
      )
      await expect(menu).toBeInViewport()
      await expect(menu.getByRole('link', { name: 'Send feedback' })).toBeVisible()
    })

    test('the personal info page shows the names, the language and a read-only email', async ({
      page,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await page.goto('/profile/info')

      await expect(page.getByRole('textbox', { name: 'First name' })).toHaveValue('Léa')
      await expect(page.getByRole('textbox', { name: 'Last name' })).toHaveValue('Martin')
      await expect(page.getByRole('textbox', { name: 'Email' })).toHaveAttribute('readonly', '')
      await expect(page.getByRole('combobox', { name: 'Language' })).toHaveText('English')
      await expectNoAccessibilityViolations(page)
    })
  })
}

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP_VIEWPORT })

  test('a link to a section lands on it', async ({ page }) => {
    await page.goto('/profile#appearance')

    const menu = page.getByRole('navigation', { name: 'Profile sections' })
    await expect(menu.getByRole('link', { name: 'Appearance' })).toHaveAttribute(
      'aria-current',
      'location',
    )
    await expect(page.getByRole('radiogroup', { name: 'Appearance' })).toBeInViewport()
  })

  test('choosing Dark switches the app theme at once', async ({ page }) => {
    await page.goto('/profile#appearance')

    await page.getByRole('radio', { name: 'Dark' }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked()
  })

  test('saving a new first and last name updates the section header at once', async ({
    page,
    api,
  }) => {
    api.respond(UPDATE_PROFILE_ROUTE, { status: HTTP_OK, body: RENAMED_ACCOUNT_RESPONSE })
    await page.goto('/profile')

    const personalInfo = page.getByRole('region', { name: 'Personal info' })
    await expect(personalInfo.getByText('Léa Martin')).toBeVisible()
    await personalInfo.getByRole('textbox', { name: 'First name' }).fill('Zoé')
    await personalInfo.getByRole('textbox', { name: 'Last name' }).fill('Dupont')
    const updateRequest = page.waitForRequest(
      (request) => request.method() === 'PATCH' && request.url().endsWith('/v1/users/me'),
    )
    await personalInfo.getByRole('button', { name: 'Save changes' }).click()

    expect((await updateRequest).postDataJSON()).toEqual({ firstName: 'Zoé', lastName: 'Dupont' })
    await expect(personalInfo.getByRole('status')).toHaveText('Saved')
    await expect(personalInfo.getByText('Zoé Dupont')).toBeVisible()
  })

  test('the news emails switch saves at once', async ({ page, api }) => {
    api.respond(UPDATE_PROFILE_ROUTE, { status: HTTP_OK, body: NEWS_ON_RESPONSE })
    await page.goto('/profile#emails')

    const toggle = page.getByRole('switch', { name: 'News & ideas by email' })
    await toggle.click()
    await expect(toggle).toBeChecked()
    expect(api.handledRequests).toContain(UPDATE_PROFILE_ROUTE)
  })

  test('the gift reserved emails switch is off by default and saves at once', async ({
    page,
    api,
  }) => {
    api.respond(UPDATE_PROFILE_ROUTE, { status: HTTP_OK, body: GIFT_RESERVED_ON_RESPONSE })
    await page.goto('/profile#emails')

    const toggle = page.getByRole('switch', { name: 'A gift was reserved on my lists' })
    await expect(toggle).not.toBeChecked()
    await expect(page.getByText('required')).toBeVisible()
    await toggle.click()
    await expect(toggle).toBeChecked()
    expect(api.handledRequests).toContain(UPDATE_PROFILE_ROUTE)
  })

  test('the news emails switch rolls back when saving fails', async ({
    page,
    api,
    consoleErrors,
  }) => {
    api.respond(UPDATE_PROFILE_ROUTE, { status: HTTP_SERVER_ERROR, body: SERVER_ERROR_BODY })
    await page.goto('/profile#emails')

    const toggle = page.getByRole('switch', { name: 'News & ideas by email' })
    await toggle.click()
    await expect(page.getByText("We couldn't save your email preference. Try again.")).toBeVisible()
    await expect(toggle).not.toBeChecked()
    expectOnlyFailedResourceErrors(consoleErrors)
  })
})

test('saving another language stores it on the account and switches the app', async ({
  page,
  api,
}) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  api.respond(UPDATE_PROFILE_ROUTE, { status: HTTP_OK, body: FRENCH_ACCOUNT_RESPONSE })
  await page.goto('/profile/info')

  await page.getByRole('combobox', { name: 'Language' }).click()
  await page.getByRole('option', { name: 'Français' }).click()
  await page.getByRole('button', { name: 'Save changes' }).click()

  await expect(page.getByRole('combobox', { name: 'Langue' })).toHaveText('Français')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  expect(api.handledRequests).toContain(UPDATE_PROFILE_ROUTE)
})

test('a failed load shows the error state, then Try again loads the profile', async ({
  page,
  api,
  consoleErrors,
}) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  api.respond(CURRENT_USER_ROUTE, { status: HTTP_SERVER_ERROR, body: SERVER_ERROR_BODY })
  await page.goto('/profile')

  await expect(page.getByRole('heading', { name: "We couldn't load your profile" })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible()
  await expectNoAccessibilityViolations(page)

  api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: CURRENT_USER_RESPONSE })
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Léa Martin' })).toBeVisible()
  expectOnlyFailedResourceErrors(consoleErrors)
})
