import type { BrowserContext, Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  CollaboratorsPreviewInviteResponseInput,
  ResendVerificationResponseInput,
  UserDetailInput,
} from '@keimelion/sdk/schemas'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const CURRENT_USER_ROUTE = 'GET /v1/users/me'
const RESEND_VERIFICATION_ROUTE = 'POST /v1/auth/resend-verification'
const ACCEPT_INVITE_ROUTE = 'POST /v1/collaborators/invites/accept'
const PREVIEW_INVITE_ROUTE = 'POST /v1/collaborators/invites/preview'
const SESSION_COOKIE_NAME = 'keimelion_web_session'
const INVITE_TOKEN = 'b'.repeat(64)
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_FORBIDDEN = 403
const MS_PER_DAY = 24 * 60 * 60 * 1000
const GRACE_DAYS_LEFT = 5
const BANNER_TITLE = `Confirm your email, ${String(GRACE_DAYS_LEFT)} days left`
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'

const GRACE_USER: UserDetailInput = {
  id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
  email: 'lea@example.com',
  username: 'Léa',
  firstName: null,
  lastName: null,
  authProvider: 'email',
  role: 'user',
  avatarImageId: null,
  avatar: null,
  isCgvAccepted: true,
  cgvAcceptedAt: '2026-11-01T00:00:00.000Z',
  isMarketingOptedIn: false,
  defaultCurrency: 'EUR',
  emailPreferences: { news: false, giftReserved: true },
  locale: 'en' as const,
  emailVerifiedAt: null,
  emailVerificationDeadlineAt: new Date(
    Date.now() + (GRACE_DAYS_LEFT - 0.5) * MS_PER_DAY,
  ).toISOString(),
  lastActiveAt: null,
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-01T00:00:00.000Z',
}

const GRACE_INVITE: CollaboratorsPreviewInviteResponseInput['invite'] = {
  id: '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a',
  list: { id: 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4', title: 'Baby Nour', occasionTypeId: null },
  inviter: { id: '2b3c4d5e-6f70-4812-9a3b-4c5d6e7f8091', username: 'Axel', avatar: null },
  invitedEmail: GRACE_USER.email,
  role: 'editor',
  createdAt: new Date(Date.now() - MS_PER_DAY).toISOString(),
  expiresAt: new Date(Date.now() + 6 * MS_PER_DAY).toISOString(),
}

const GENERIC_RESEND_RESPONSE: ResendVerificationResponseInput = {
  message: 'If the account exists and is not verified, a new email has been sent',
}

function errorBody(code: string): ApiErrorBodyInput {
  return { message: code, code, metadata: {} }
}

async function storeGraceSession(
  context: BrowserContext,
  baseURL: string | undefined,
): Promise<void> {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
  await context.addInitScript((user) => {
    localStorage.setItem('keimelion_access_token', 'grace-access')
    localStorage.setItem('keimelion_refresh_token', 'grace-refresh')
    localStorage.setItem('keimelion_user', JSON.stringify(user))
  }, GRACE_USER)
}

function banner(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('complementary', { name: BANNER_TITLE })
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
      const size = `${String(viewport.width)} px`

      test(`a signed-in page reminds an unverified user to confirm the email at ${size}`, async ({
        page,
        context,
        baseURL,
        api,
      }) => {
        await page.setViewportSize(viewport)
        await storeGraceSession(context, baseURL)
        api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: GRACE_USER } })
        api.respond(RESEND_VERIFICATION_ROUTE, { status: HTTP_OK, body: GENERIC_RESEND_RESPONSE })
        await page.goto('/lists')

        await expect(banner(page)).toBeVisible()
        await banner(page).getByRole('button', { name: 'Resend email' }).click()
        await expect(banner(page).getByRole('status')).toHaveText(
          "If your account isn't verified yet, a new link has been sent.",
        )
        await expect(banner(page).getByRole('button', { name: /Resend in \d+ s/ })).toBeDisabled()
        await expectNoAccessibilityViolations(page)
      })

      test(`an unverified user is asked to confirm the email to accept an invitation at ${size}`, async ({
        page,
        context,
        baseURL,
        api,
        consoleErrors,
      }) => {
        await page.setViewportSize(viewport)
        await storeGraceSession(context, baseURL)
        api.respond(ACCEPT_INVITE_ROUTE, {
          status: HTTP_FORBIDDEN,
          body: errorBody('EMAIL_NOT_VERIFIED'),
        })
        api.respond(PREVIEW_INVITE_ROUTE, { status: HTTP_OK, body: { invite: GRACE_INVITE } })
        await page.goto(`/invites/accept#token=${INVITE_TOKEN}`)

        await page.getByRole('button', { name: 'Accept and open the list' }).click()

        await expect(page.getByText('Confirm your email first')).toBeVisible()
        await expect(page.getByRole('button', { name: 'Resend email' })).toBeVisible()
        await expect(page).toHaveURL('/invites/accept')
        await expectNoAccessibilityViolations(page)
        expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(
          true,
        )
        consoleErrors.length = 0
      })
    }
  })
}

test('a dismissed reminder stays hidden for the session and comes back on the next visit', async ({
  page,
  context,
  baseURL,
  api,
}) => {
  await storeGraceSession(context, baseURL)
  api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: GRACE_USER } })
  await page.goto('/lists')

  await banner(page).getByRole('button', { name: 'Dismiss' }).click()
  await expect(banner(page)).toBeHidden()
  await page.goto('/profile')
  await page.goto('/lists')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(banner(page)).toBeHidden()

  await page.evaluate(() => {
    sessionStorage.clear()
  })
  await page.reload()
  await expect(banner(page)).toBeVisible()
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the reminder appears in place, without unfolding', async ({
    page,
    context,
    baseURL,
    api,
  }) => {
    await storeGraceSession(context, baseURL)
    api.respond(CURRENT_USER_ROUTE, { status: HTTP_OK, body: { user: GRACE_USER } })
    await page.goto('/lists')

    await expect(banner(page)).toBeVisible()
    const isRenderedInPlace = await banner(page).evaluate(
      (element) =>
        element instanceof HTMLElement &&
        element.getBoundingClientRect().height === element.offsetHeight &&
        element.checkVisibility({ opacityProperty: true }),
    )
    expect(isRenderedInPlace).toBe(true)
  })
})
