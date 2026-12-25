import type { BrowserContext } from '@playwright/test'
import type { ApiErrorBodyInput, UsersUpdateProfileResponseInput } from '@keimelion/sdk/schemas'
import { CURRENT_USER_RESPONSE, CURRENT_USER_ROUTE } from './support/api-fixtures'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_NO_CONTENT = 204
const HTTP_UNAUTHORIZED = 401
const HTTP_SERVER_ERROR = 500
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const UPDATE_PROFILE_ROUTE = 'PATCH /v1/users/me'
const REQUEST_EMAIL_CHANGE_ROUTE = 'POST /v1/users/me/request-email-change'
const FORGOT_PASSWORD_ROUTE = 'POST /v1/auth/forgot-password'
const LOG_OUT_ROUTE = 'POST /v1/auth/logout'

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

const MAX_CROP_GAP_PX = 3
const PHOTO_ID = '7a1c2a4e-0b7d-4c35-9e21-3a8f5d6b7c91'
const PHOTO_URL = 'https://cdn.example.com/lea.png'
const PHOTO_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)
const VIEWPORT_WITH_PHOTO_BY_THEME = { light: MOBILE_VIEWPORT, dark: DESKTOP_VIEWPORT } as const

const WITH_PHOTO_RESPONSE: UsersUpdateProfileResponseInput = {
  user: {
    ...CURRENT_USER_RESPONSE.user,
    avatarImageId: PHOTO_ID,
    avatar: {
      id: PHOTO_ID,
      hash: 'hash',
      mime: 'image/png',
      sizeBytes: PHOTO_BYTES.length,
      width: 1,
      height: 1,
      createdAt: CURRENT_USER_RESPONSE.user.createdAt,
      urls: { sm: PHOTO_URL, md: PHOTO_URL, lg: PHOTO_URL },
    },
  },
}

const FRENCH_ACCOUNT_RESPONSE: UsersUpdateProfileResponseInput = {
  user: { ...CURRENT_USER_RESPONSE.user, locale: 'fr' },
}

const SERVER_ERROR_BODY: ApiErrorBodyInput = {
  message: 'Internal error',
  code: 'INTERNAL_ERROR',
  metadata: {},
}

const UNAUTHORIZED_BODY: ApiErrorBodyInput = {
  message: 'Unauthorized',
  code: 'UNAUTHORIZED',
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

    test('the mobile profile groups its rows and opens each one in a sheet', async ({ page }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await page.goto('/profile')

      await expect(page.getByRole('heading', { level: 1, name: 'Léa' })).toBeVisible()
      await expect(page.getByRole('navigation', { name: 'Profile sections' })).toHaveCount(0)
      const account = page.getByRole('region', { name: 'Account' })
      await expect(account.getByRole('button', { name: /Appearance\s*System/ })).toBeVisible()
      await expect(
        page.getByRole('region', { name: 'Privacy' }).getByRole('button', {
          name: 'Delete my account',
        }),
      ).toBeVisible()
      await expect(page.getByRole('button', { name: 'Log out' })).toHaveCount(1)
      await expectNoAccessibilityViolations(page)

      await account.getByRole('button', { name: /Password/ }).click()
      const passwordSheet = page.getByRole('dialog', { name: 'Password' })
      await expect(passwordSheet.getByLabel('Current password')).toBeVisible()
      await expect(passwordSheet.getByRole('button', { name: 'Reset my password' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
      await page.keyboard.press('Escape')
      await expect(passwordSheet).toBeHidden()

      await account.getByRole('button', { name: /Email notifications/ }).click()
      const emailsSheet = page.getByRole('dialog', { name: 'Email notifications' })
      await expect(emailsSheet.getByRole('switch', { name: 'News & ideas by email' })).toBeVisible()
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
      await expect(menu.getByRole('link', { name: 'My reservations' })).toHaveCount(0)
      await expect(menu.getByRole('link', { name: 'Invitations' })).toHaveCount(0)
      await expectNoAccessibilityViolations(page)

      await menu.getByRole('link', { name: 'Privacy' }).click()
      await expect(page).toHaveURL(/#privacy$/)
      await expect(menu.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
        'aria-current',
        'location',
      )
      await expect(menu).toBeInViewport()
      await expect(menu.getByRole('link', { name: 'Send feedback' })).toHaveCount(0)
      await expect(menu.getByRole('link', { name: 'Legal' })).toHaveAttribute('href', '/en/legal')
      await expect(menu.getByRole('button', { name: 'Log out' })).toHaveCount(0)
      await expect(
        page
          .getByRole('region', { name: 'Personal info' })
          .getByRole('button', { name: 'Log out' }),
      ).toBeVisible()
      await expect(page.getByRole('heading', { level: 3, name: 'Password' })).toBeVisible()
      await expect(page.getByLabel('Current password')).toBeVisible()
      await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled()
      await expect(page.getByRole('button', { name: 'Reset my password' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test('the personal info section shows the username and the language', async ({ page }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await page.goto('/profile')
      await page.getByRole('button', { name: /Personal info/ }).click()

      await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled()
      await expect(page.getByRole('textbox', { name: 'Username' })).toHaveValue('Léa')
      await expect(page.getByRole('combobox', { name: 'Language' })).toHaveText('English')
      await expectNoAccessibilityViolations(page)
    })
  })
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`account email and password reset in the ${colorScheme} theme`, () => {
    const isMobile = VIEWPORT_WITH_PHOTO_BY_THEME[colorScheme] === MOBILE_VIEWPORT
    test.use({ colorScheme, viewport: VIEWPORT_WITH_PHOTO_BY_THEME[colorScheme] })

    test('a new email address is requested, corrected and sent again', async ({ page, api }) => {
      api.respond(REQUEST_EMAIL_CHANGE_ROUTE, { status: HTTP_OK, body: { message: 'sent' } })
      await page.goto('/profile')
      const opener = page.getByRole('button', {
        name: isMobile ? /^Email address/ : 'Change your email address',
      })
      await opener.click()
      const dialog = page.getByRole('dialog', { name: 'Change your email address' })
      await dialog.getByLabel('New email address').fill('lea.martin@example.com')
      await dialog.getByLabel('Current password').fill('my-password')
      await expectNoAccessibilityViolations(page)
      await dialog.getByRole('button', { name: 'Send the link' }).click()

      await expect(dialog.getByRole('status')).toContainText('lea.martin@example.com')
      await expectNoAccessibilityViolations(page)
      await dialog.getByRole('button', { name: 'Correct the address' }).click()
      await expect(dialog.getByLabel('New email address')).toHaveValue('lea.martin@example.com')
      await dialog.getByLabel('Current password').fill('my-password')
      await dialog.getByRole('button', { name: 'Send the link' }).click()
      await dialog.getByRole('button', { name: 'Got it' }).click()

      await expect(dialog).toBeHidden()
      await expect(opener).toBeFocused()
      expect(
        api.handledRequests.filter((route) => route === REQUEST_EMAIL_CHANGE_ROUTE),
      ).toHaveLength(2)
    })

    test('the password reset link is only sent once confirmed', async ({ page, api }) => {
      api.respond(FORGOT_PASSWORD_ROUTE, { status: HTTP_OK, body: { message: 'sent' } })
      await page.goto('/profile')
      if (isMobile) await page.getByRole('button', { name: 'Password', exact: true }).click()
      const opener = page.getByRole('button', { name: 'Reset my password' })
      const confirmation = page.getByRole('alertdialog', { name: 'Reset your password?' })

      await opener.click()
      await expect(confirmation).toBeVisible()
      await expectNoAccessibilityViolations(page)
      await page.keyboard.press('Escape')
      await expect(confirmation).toBeHidden()
      await expect(opener).toBeFocused()
      expect(api.handledRequests).not.toContain(FORGOT_PASSWORD_ROUTE)

      await opener.click()
      await confirmation.getByRole('button', { name: 'Send the link' }).click()
      await expect(confirmation).toBeHidden()
      await expect(page.getByText(/We sent a link to .* to choose a new password/)).toBeVisible()
      await expect(opener).toBeVisible()
      expect(api.handledRequests.filter((route) => route === FORGOT_PASSWORD_ROUTE)).toHaveLength(1)
    })
  })
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`profile photo in the ${colorScheme} theme`, () => {
    test.use({ colorScheme, viewport: VIEWPORT_WITH_PHOTO_BY_THEME[colorScheme] })

    test('a photo is cropped and added, then removed', async ({ page, api }) => {
      await page.route(PHOTO_URL, (route) =>
        route.fulfill({ contentType: 'image/png', body: PHOTO_BYTES }),
      )
      api.respond(UPDATE_PROFILE_ROUTE, { status: HTTP_OK, body: WITH_PHOTO_RESPONSE })
      await page.goto('/profile')

      await page.getByRole('button', { name: 'Add a photo' }).click()
      const chooseButton = page.getByRole('button', { name: /Choose a photo/ })
      await expect(chooseButton).toBeVisible()
      await expectNoAccessibilityViolations(page)
      const fileChooserOpened = page.waitForEvent('filechooser')
      await chooseButton.click()
      const fileChooser = await fileChooserOpened
      await fileChooser.setFiles({ name: 'lea.png', mimeType: 'image/png', buffer: PHOTO_BYTES })

      const cropDialog = page.getByRole('dialog', { name: 'Crop your photo' })
      await expect(cropDialog.getByRole('slider', { name: 'Zoom' })).toBeVisible()
      await expect(cropDialog.getByRole('button', { name: 'Save photo' })).toBeEnabled()
      await expectNoAccessibilityViolations(page)
      const cropCircle = page.getByTestId('cropper')
      await expect(cropCircle).toBeVisible()
      const frameWidth = (await page.getByTestId('container').boundingBox())?.width ?? 0
      const circleWidth = (await cropCircle.boundingBox())?.width ?? 0
      expect(Math.abs(frameWidth - circleWidth)).toBeLessThan(MAX_CROP_GAP_PX)
      const uploadRequested = page.waitForRequest(
        (request) => request.method() === 'PATCH' && request.url().endsWith('/v1/users/me'),
      )
      await cropDialog.getByRole('button', { name: 'Save photo' }).click()
      const upload = await uploadRequested
      expect(await upload.headerValue('content-type')).toContain('multipart/form-data')
      await expect(cropDialog).toHaveCount(0)

      await expect(page.locator(`main img[src="${PHOTO_URL}"]`).first()).toBeAttached()
      await expectNoAccessibilityViolations(page)

      api.respond(UPDATE_PROFILE_ROUTE, { status: HTTP_OK, body: CURRENT_USER_RESPONSE })
      await page.getByRole('button', { name: 'Edit profile photo' }).click()
      await expect(page.getByRole('dialog', { name: 'Profile photo' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
      await page.getByRole('button', { name: 'Remove photo' }).click()
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Add a photo' })).toBeFocused()
      await expect(page.locator(`main img[src="${PHOTO_URL}"]`)).toHaveCount(0)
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

  test('the news emails switch saves at once', async ({ page, api }) => {
    api.respond(UPDATE_PROFILE_ROUTE, { status: HTTP_OK, body: NEWS_ON_RESPONSE })
    await page.goto('/profile#emails')

    const toggle = page.getByRole('switch', { name: 'News & ideas by email' })
    await toggle.click()
    await expect(toggle).toBeChecked()
    await expect(page.getByText('Email preference saved')).toBeVisible()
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
    await expect(page.getByText('Email preference saved')).toBeVisible()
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
  await page.goto('/profile')
  await page.getByRole('button', { name: /Personal info/ }).click()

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
  await expect(page.getByRole('heading', { level: 1, name: 'Léa' })).toBeVisible()
  expectOnlyFailedResourceErrors(consoleErrors)
})

test('logging out leaves the profile for the home page', async ({ page, api }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  api.respond(LOG_OUT_ROUTE, { status: HTTP_NO_CONTENT, body: null })
  await page.goto('/profile')
  const logOutButton = page.getByRole('button', { name: 'Log out' })
  await expect(logOutButton).toBeVisible()
  api.respond(CURRENT_USER_ROUTE, { status: HTTP_UNAUTHORIZED, body: UNAUTHORIZED_BODY })
  await logOutButton.click()

  await expect(page.getByRole('link', { name: 'Log in' }).first()).toBeVisible()
  await page.waitForLoadState('networkidle')
  await expect(page).toHaveURL('/en')
  expect(api.handledRequests).toContain(LOG_OUT_ROUTE)
})
