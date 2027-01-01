import { createHash } from 'node:crypto'
import type { Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  ForgotPasswordResponseInput,
  LoginResponseInput,
  ExternalLoginRequestInput,
  ExternalLoginResponseInput,
  RegisterResponseInput,
  ResetPasswordResponseInput,
  CurrentUserDetailInput,
} from '@keimelion/sdk/schemas'
import {
  COLOR_SCHEMES,
  DESKTOP_VIEWPORT,
  MOBILE_VIEWPORT,
  VIEWPORT_BY_THEME,
} from './support/displays'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const LOGIN_ROUTE = 'POST /v1/auth/login'
const REGISTER_ROUTE = 'POST /v1/auth/register'
const GOOGLE_LOGIN_ROUTE = 'POST /v1/auth/oauth/google'
const GOOGLE_SIGN_UP_ROUTE = 'POST /v1/auth/oauth/google/sign-up'
const SIGN_UP_TOKEN = 'signed-identity'
const GOOGLE_AUTHORIZATION_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_CODE = '4/0AfgeXvu-code'
const FORGOT_PASSWORD_ROUTE = 'POST /v1/auth/forgot-password'
const RESET_PASSWORD_ROUTE = 'POST /v1/auth/reset-password'
const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_FOUND = 302
const HTTP_BAD_REQUEST = 400
const HTTP_UNAUTHORIZED = 401
const HTTP_FORBIDDEN = 403
const HTTP_NOT_FOUND = 404
const HTTP_CONFLICT = 409
const HTTP_NO_CONTENT = 204
const RESET_TOKEN = 'a'.repeat(64)
const PASSWORD = 'a long sentence works'
const CURRENT_USER_ROUTE = 'GET /v1/users/me'
const GRACE_DAYS = 7
const MS_PER_DAY = 24 * 60 * 60 * 1000
const GRACE_DEADLINE = new Date(Date.now() + GRACE_DAYS * MS_PER_DAY).toISOString()
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'

const USER: CurrentUserDetailInput = {
  id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
  email: 'lea@example.com',
  username: 'Léa',
  authProvider: 'email',
  hasPassword: true,
  linkedProviders: [],
  role: 'user',
  avatarImageId: null,
  avatar: null,
  isCgvAccepted: true,
  cgvAcceptedAt: '2026-11-01T00:00:00.000Z',
  isMarketingOptedIn: false,
  defaultCurrency: 'EUR',
  emailPreferences: { news: false, giftReserved: true },
  locale: 'en' as const,
  emailVerifiedAt: '2026-11-01T00:00:00.000Z',
  emailVerificationDeadlineAt: null,
  lastActiveAt: null,
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
}

const LOGIN_RESPONSE: LoginResponseInput = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: USER,
}
const REGISTER_RESPONSE: RegisterResponseInput = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: { ...USER, emailVerifiedAt: null, emailVerificationDeadlineAt: GRACE_DEADLINE },
}
const GOOGLE_LOGIN_RESPONSE: ExternalLoginResponseInput = {
  accessToken: 'access',
  refreshToken: 'refresh',
  user: { ...USER, authProvider: 'google', hasPassword: false, linkedProviders: ['google'] },
  isNewAccount: false,
  isNewlyLinked: false,
  isPasswordRemoved: false,
}
const FORGOT_PASSWORD_RESPONSE: ForgotPasswordResponseInput = {
  message: 'If this email is registered, a reset link has been sent',
}
const RESET_PASSWORD_RESPONSE: ResetPasswordResponseInput = {
  message: 'Password reset successfully',
}

function errorBody(code: string): ApiErrorBodyInput {
  return { message: code, code, metadata: {} }
}

function expectOnlyFailedResourceErrors(consoleErrors: string[]): void {
  expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
  consoleErrors.length = 0
}

async function heading(page: Page, name: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
}

async function logIn(page: Page, email: string): Promise<void> {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Log in' }).click()
}

async function answerAsGoogle(page: Page, answer: Record<string, string>): Promise<void> {
  await page.route(`${GOOGLE_AUTHORIZATION_URL}?*`, async (route) => {
    const request = new URL(route.request().url()).searchParams
    const callbackUrl = new URL(request.get('redirect_uri') ?? '')
    callbackUrl.search = new URLSearchParams({
      ...answer,
      state: request.get('state') ?? '',
    }).toString()
    await route.fulfill({
      status: HTTP_FOUND,
      headers: { location: callbackUrl.toString() },
    })
  })
}

async function stayOnTheWayToGoogle(page: Page): Promise<void> {
  await page.route(`${GOOGLE_AUTHORIZATION_URL}?*`, async (route) => {
    await route.fulfill({ status: HTTP_NO_CONTENT })
  })
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`

    for (const { path, title } of [
      { path: '/auth/login', title: 'Log in' },
      { path: '/auth/signup', title: 'Create an account' },
      { path: '/auth/forgot-password', title: 'Forgot your password?' },
      { path: `/auth/reset-password#token=${RESET_TOKEN}`, title: 'New password' },
    ]) {
      test(`${path.split('#')[0] ?? path} has no accessibility violation at ${size}`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport)
        await page.goto(path)

        await heading(page, title)
        await expectNoAccessibilityViolations(page)
      })
    }

    test(`the errors and the way to Google have no accessibility violation at ${size}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await stayOnTheWayToGoogle(page)
      await page.goto('/auth/signup?provider=google&error=OAUTH_EMAIL_TAKEN')
      await page.getByRole('button', { name: 'Create my account' }).click()

      await expect(page.getByText('Enter your email.')).toBeVisible()
      await expect(page.getByText('You already have an account.')).toBeVisible()
      await expectNoAccessibilityViolations(page)

      await page.getByRole('button', { name: 'Continue with Google' }).click()

      await heading(page, 'Off to Google')
      await expectNoAccessibilityViolations(page)
    })

    test(`a first visit from the login page asks before creating the account at ${size}`, async ({
      page,
      api,
      consoleErrors,
    }) => {
      await page.setViewportSize(viewport)
      api.respond(GOOGLE_LOGIN_ROUTE, {
        status: HTTP_NOT_FOUND,
        body: {
          ...errorBody('OAUTH_ACCOUNT_NOT_FOUND'),
          metadata: { email: 'lea@gmail.com', signUpToken: SIGN_UP_TOKEN },
        },
      })
      api.respond(GOOGLE_SIGN_UP_ROUTE, {
        status: HTTP_OK,
        body: { ...GOOGLE_LOGIN_RESPONSE, isNewAccount: true },
      })
      await answerAsGoogle(page, { code: GOOGLE_CODE })
      await page.goto('/auth/login')
      await page.getByRole('button', { name: 'Continue with Google' }).click()

      await heading(page, 'Create your account?')
      await expect(page.getByText('lea@gmail.com')).toBeVisible()
      await expectNoAccessibilityViolations(page)
      expectOnlyFailedResourceErrors(consoleErrors)

      const signUpRequest = page.waitForRequest('**/v1/auth/oauth/google/sign-up')
      await page.getByRole('button', { name: 'Create my account' }).click()

      expect((await signUpRequest).postDataJSON()).toEqual({ signUpToken: SIGN_UP_TOKEN })
      await expect(page).toHaveURL('/lists/new')
    })
  })
}

test('the desktop log in shows the journey, the phone shows the hero', async ({ page }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  await page.goto('/auth/login')
  await expect(page.getByText('From an idea to a wrapped gift.')).toBeVisible()

  await page.setViewportSize(MOBILE_VIEWPORT)
  await expect(page.getByText('From an idea to a wrapped gift.')).toBeHidden()
  await expect(page.getByRole('link', { name: 'Back' })).toBeVisible()
})

test('logging in returns to the page the user asked for', async ({ page, api }) => {
  api.respond(LOGIN_ROUTE, { status: HTTP_OK, body: LOGIN_RESPONSE })
  await page.goto('/auth/login?next=%2Flists%3Ftab%3Dshared')

  await logIn(page, 'lea@example.com')

  await expect(page).toHaveURL('/lists?tab=shared')
  await expect(page.getByRole('heading', { level: 1, name: 'My lists' })).toBeVisible()
})

test('logging in applies the language stored on the account', async ({ page, api, context }) => {
  api.respond(LOGIN_ROUTE, {
    status: HTTP_OK,
    body: { ...LOGIN_RESPONSE, user: { ...USER, locale: 'fr' } },
  })
  await page.goto('/auth/login?next=%2Flists')

  await logIn(page, 'lea@example.com')

  await expect(page.getByRole('heading', { level: 1, name: 'Mes listes' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  const cookies = await context.cookies()
  expect(cookies).toContainEqual(expect.objectContaining({ name: 'keimelion_locale', value: 'fr' }))
})

test('wrong credentials show inline under the password', async ({ page, api, consoleErrors }) => {
  api.respond(LOGIN_ROUTE, { status: HTTP_UNAUTHORIZED, body: errorBody('UNAUTHORIZED') })
  await page.goto('/auth/login')

  await logIn(page, 'lea@example.com')

  await expect(page.getByText('Wrong email or password.')).toBeVisible()
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('aria-invalid', 'true')
  await expect(page).toHaveURL('/auth/login')
  expectOnlyFailedResourceErrors(consoleErrors)
})

test('an unverified login opens check-inbox with the typed email', async ({
  page,
  api,
  consoleErrors,
}) => {
  api.respond(LOGIN_ROUTE, { status: HTTP_FORBIDDEN, body: errorBody('EMAIL_NOT_VERIFIED') })
  await page.goto('/auth/login')

  await logIn(page, 'unverified@example.com')

  await expect(page).toHaveURL('/auth/check-inbox')
  await heading(page, 'Check your inbox')
  await expect(page.getByLabel('Email')).toHaveValue('unverified@example.com')
  expectOnlyFailedResourceErrors(consoleErrors)
})

test('signing up keeps the form while reading the terms, then opens the onboarding', async ({
  page,
  api,
}) => {
  api.respond(REGISTER_ROUTE, { status: HTTP_CREATED, body: REGISTER_RESPONSE })
  api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: REGISTER_RESPONSE.user } })
  await page.goto('/auth/signup')
  await page.getByLabel('Username').fill('Léa')
  await page.getByLabel('Email').fill('lea@example.com')
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)

  await page.getByRole('link', { name: 'Terms of use' }).click()
  await expect(page.getByRole('dialog', { name: 'Terms of use' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page).toHaveURL('/auth/signup')
  await expect(page.getByLabel('Username')).toHaveValue('Léa')

  await page.getByRole('button', { name: 'Create my account' }).click()

  await expect(page).toHaveURL('/lists/new')
  await expect(page.getByText('Confirm your email, 7 days left')).toBeVisible()
})

test('continuing with Google opens the page the user asked for', async ({ page, api }) => {
  api.respond(GOOGLE_LOGIN_ROUTE, { status: HTTP_OK, body: GOOGLE_LOGIN_RESPONSE })
  await answerAsGoogle(page, { code: GOOGLE_CODE })
  await page.goto('/auth/login?next=%2Flists%3Ftab%3Dshared')

  const googleRequest = page.waitForRequest(`${GOOGLE_AUTHORIZATION_URL}?*`)
  const loginRequest = page.waitForRequest('**/v1/auth/oauth/google')
  await page.getByRole('button', { name: 'Continue with Google' }).click()

  const codeChallenge = new URL((await googleRequest).url()).searchParams.get('code_challenge')
  await heading(page, 'Logging you in…')
  const { code, codeVerifier } = (await loginRequest).postDataJSON() as ExternalLoginRequestInput
  expect(code).toBe(GOOGLE_CODE)
  expect(createHash('sha256').update(codeVerifier).digest('base64url')).toBe(codeChallenge)
  await expect(page).toHaveURL('/lists?tab=shared')
  await expect(page.getByRole('heading', { level: 1, name: 'My lists' })).toBeVisible()
})

test('a first visit from the sign-up page creates the account in one go', async ({ page, api }) => {
  api.respond(GOOGLE_LOGIN_ROUTE, {
    status: HTTP_OK,
    body: { ...GOOGLE_LOGIN_RESPONSE, isNewAccount: true },
  })
  await answerAsGoogle(page, { code: GOOGLE_CODE })
  await page.goto('/auth/signup')

  const loginRequest = page.waitForRequest('**/v1/auth/oauth/google')
  await page.getByRole('button', { name: 'Continue with Google' }).click()

  const { acceptsTerms } = (await loginRequest).postDataJSON() as ExternalLoginRequestInput
  expect(acceptsTerms).toBe(true)
  await expect(page).toHaveURL('/lists/new')
})

test('cancelling on the way to Google keeps what was typed', async ({ page }) => {
  await stayOnTheWayToGoogle(page)
  await page.goto('/auth/signup')
  await page.getByLabel('Email').fill('lea@example.com')

  await page.getByRole('button', { name: 'Continue with Google' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Off to Google' })).toBeFocused()
  await page.getByRole('button', { name: 'Cancel' }).click()

  await heading(page, 'Create an account')
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeFocused()
  await expect(page.getByLabel('Email')).toHaveValue('lea@example.com')
})

test('cancelling on Google goes back to the login page', async ({ page }) => {
  await answerAsGoogle(page, { error: 'access_denied' })
  await page.goto('/auth/login?next=%2Fprofile')

  const callback = page.waitForRequest('**/auth/google/callback?*')
  await page.getByRole('button', { name: 'Continue with Google' }).click()

  await callback
  await expect(page).toHaveURL('/auth/login?next=%2Fprofile')
  await heading(page, 'Log in')
})

test('a Google email that already has an account leads to the login page', async ({
  page,
  api,
  consoleErrors,
}) => {
  api.respond(GOOGLE_LOGIN_ROUTE, {
    status: HTTP_CONFLICT,
    body: errorBody('OAUTH_EMAIL_TAKEN'),
  })
  await answerAsGoogle(page, { code: GOOGLE_CODE })
  await page.goto('/auth/signup?next=%2Fprofile')

  await page.getByRole('button', { name: 'Continue with Google' }).click()

  const alert = page.getByRole('main').getByRole('alert')
  await expect(alert).toHaveText(
    'You already have an account. This address is already in use. Log in the way you usually do, then link Google from your profile.',
  )
  await heading(page, 'Create an account')
  await alert.getByRole('link', { name: 'Log in' }).click()

  await expect(page).toHaveURL('/auth/login?next=%2Fprofile')
  await heading(page, 'Log in')
  await expect(alert).toBeHidden()
  expectOnlyFailedResourceErrors(consoleErrors)
})

test('forgot password confirms without revealing the account', async ({ page, api }) => {
  api.respond(FORGOT_PASSWORD_ROUTE, { status: HTTP_OK, body: FORGOT_PASSWORD_RESPONSE })
  await page.goto('/auth/forgot-password')

  await page.getByLabel('Email').fill('lea@example.com')
  await page.getByRole('button', { name: 'Send the link' }).click()

  await expect(page.getByRole('status').filter({ hasText: 'Done.' })).toHaveText(
    "Done. If lea@example.com has an account, the link is on its way. It's valid for 1 hour.",
  )
})

test('a reset link sets the new password, then opens the login page', async ({ page, api }) => {
  api.respond(RESET_PASSWORD_ROUTE, { status: HTTP_OK, body: RESET_PASSWORD_RESPONSE })
  await page.goto(`/auth/reset-password#token=${RESET_TOKEN}`)

  await heading(page, 'New password')
  await expect(page).toHaveURL('/auth/reset-password')
  await page.getByLabel('New password').fill(PASSWORD)
  await page.getByLabel('Confirm').fill(PASSWORD)
  await page.getByRole('button', { name: 'Save and log in' }).click()

  await expect(page).toHaveURL('/auth/login')
  await expect(page.getByText('Password updated. Log in with your new password.')).toBeVisible()
})

test('an expired reset link offers a new one', async ({ page, api, consoleErrors }) => {
  api.respond(RESET_PASSWORD_ROUTE, {
    status: HTTP_BAD_REQUEST,
    body: errorBody('INVALID_RESET_TOKEN'),
  })
  await page.goto(`/auth/reset-password#token=${RESET_TOKEN}`)

  await page.getByLabel('New password').fill(PASSWORD)
  await page.getByLabel('Confirm').fill(PASSWORD)
  await page.getByRole('button', { name: 'Save and log in' }).click()

  await heading(page, 'This link has expired')
  await expect(page.getByRole('link', { name: 'Ask for a new one' })).toHaveAttribute(
    'href',
    '/auth/forgot-password',
  )
  expectOnlyFailedResourceErrors(consoleErrors)
})
