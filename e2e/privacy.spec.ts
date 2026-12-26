import type { BrowserContext, Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  ListsListResponseInput,
  MessageResponseInput,
} from '@keimelion/sdk/schemas'
import {
  CURRENT_USER_ID,
  CURRENT_USER_ROUTE,
  LISTS_ROUTE,
  MY_RESERVATIONS_ROUTE,
} from './support/api-fixtures'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type ListFixture = ListsListResponseInput['items'][number]

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_UNAUTHORIZED = 401
const HTTP_SERVER_ERROR = 500
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const EXPORT_ROUTE = 'GET /v1/users/me/export'
const DELETE_ACCOUNT_ROUTE = 'DELETE /v1/users/me'
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const AXEL_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'
const WEDDING_TITLE = "Léa & Axel's wedding"

const WEDDING_LIST: ListFixture = {
  id: 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3',
  title: WEDDING_TITLE,
  slug: 'lea-axel-wedding',
  description: null,
  visibility: 'private',
  occasionTypeId: null,
  eventDate: null,
  coverImage: null,
  owner: { id: CURRENT_USER_ID, email: 'lea@example.com', username: 'Léa', avatar: null },
  collaborators: [
    {
      inviteId: null,
      user: { id: AXEL_ID, email: 'axel@example.com', username: 'Axel', avatar: null },
      invitedEmail: null,
      status: 'accepted',
      role: 'editor',
      expiresAt: null,
    },
  ],
  tags: [],
  personalNote: null,
  isInspiration: false,
  language: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
  itemCount: 0,
}

const ONE_OWNED_LIST_RESPONSE: ListsListResponseInput = {
  items: [WEDDING_LIST],
  pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
}

const DELETED_RESPONSE: MessageResponseInput = { message: 'Account deleted successfully' }

const UNAUTHORIZED_BODY: ApiErrorBodyInput = {
  message: 'Unauthorized',
  code: 'UNAUTHORIZED',
  metadata: {},
}

const SERVER_ERROR_BODY: ApiErrorBodyInput = {
  message: 'Internal error',
  code: 'INTERNAL_ERROR',
  metadata: {},
}

async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
}

async function openConfirmationStep(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Delete my account…' }).click()
  const stepOne = page.getByRole('dialog', { name: /Here's what will be deleted/ })
  await expect(stepOne.getByText(WEDDING_TITLE)).toBeVisible()
  await stepOne.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('dialog', { name: /Type DELETE to confirm/ })).toBeVisible()
}

function expectOnlyFailedResourceErrors(consoleErrors: string[]): void {
  expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
  consoleErrors.length = 0
}

test.beforeEach(async ({ context, baseURL, api }) => {
  await signIn(context, baseURL)
  api.respond(LISTS_ROUTE, { status: HTTP_OK, body: ONE_OWNED_LIST_RESPONSE })
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme, reducedMotion: 'reduce' })

    test('the privacy rows open the download sheet and walk through both deletion steps on mobile', async ({
      page,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await page.goto('/profile')

      const privacy = page.getByRole('region', { name: 'Privacy' })
      await privacy.getByRole('button', { name: 'Download my data' }).click()
      const downloadSheet = page.getByRole('dialog', { name: 'Download my data' })
      await expect(downloadSheet.getByRole('button', { name: 'Get my data' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
      await page.keyboard.press('Escape')
      await expect(downloadSheet).toBeHidden()

      await privacy.getByRole('button', { name: 'Delete my account' }).click()
      const stepOne = page.getByRole('dialog', { name: /Here's what will be deleted/ })
      await expect(stepOne.getByText('shared · 1 person')).toBeVisible()
      await expect(stepOne.getByRole('button', { name: 'Continue' })).toBeEnabled()
      await expectNoAccessibilityViolations(page)

      await stepOne.getByRole('button', { name: 'Continue' }).click()
      const stepTwo = page.getByRole('dialog', { name: /Type DELETE to confirm/ })
      await expect(stepTwo.getByRole('button', { name: 'Delete everything' })).toBeDisabled()
      await expectNoAccessibilityViolations(page)
    })

    test('the goodbye page links back home', async ({ page }) => {
      await page.goto('/goodbye')

      await expect(
        page.getByRole('heading', { level: 1, name: 'Your account is deleted' }),
      ).toBeVisible()
      await expect(page.getByRole('link', { name: 'Back to the home page' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })
  })
}

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP_VIEWPORT })

  test('Get my data downloads the ZIP export', async ({ page, api }) => {
    api.respond(EXPORT_ROUTE, { status: HTTP_OK, body: {} })
    await page.goto('/profile#privacy')

    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Get my data' }).click()

    expect((await download).suggestedFilename()).toBe('keimelion-export.zip')
    await expect(page.getByText('Your data is in your downloads')).toBeVisible()
  })

  test('typing DELETE deletes the account and lands on the goodbye page', async ({ page, api }) => {
    api.respond(DELETE_ACCOUNT_ROUTE, { status: HTTP_OK, body: DELETED_RESPONSE })
    await page.goto('/profile#privacy')
    await openConfirmationStep(page)

    await page.getByRole('textbox', { name: 'Type DELETE to confirm' }).fill('delete')
    for (const signedInRoute of [CURRENT_USER_ROUTE, LISTS_ROUTE, MY_RESERVATIONS_ROUTE]) {
      api.respond(signedInRoute, { status: HTTP_UNAUTHORIZED, body: UNAUTHORIZED_BODY })
    }
    await page.getByRole('button', { name: 'Delete everything' }).click()

    await expect(page).toHaveURL(/\/goodbye$/)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Your account is deleted' }),
    ).toBeVisible()
    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible()
    expect(api.handledRequests).toContain(DELETE_ACCOUNT_ROUTE)
  })

  test('a failed deletion keeps the account and shows the error', async ({
    page,
    api,
    consoleErrors,
  }) => {
    api.respond(DELETE_ACCOUNT_ROUTE, { status: HTTP_SERVER_ERROR, body: SERVER_ERROR_BODY })
    await page.goto('/profile#privacy')
    await openConfirmationStep(page)

    await page.getByRole('textbox', { name: 'Type DELETE to confirm' }).fill('DELETE')
    await page.getByRole('button', { name: 'Delete everything' }).click()

    await expect(
      page.getByRole('alert').filter({ hasText: 'Your account was not deleted.' }),
    ).toBeVisible()
    await expect(page).toHaveURL(/\/profile/)
    expectOnlyFailedResourceErrors(consoleErrors)
  })
})
