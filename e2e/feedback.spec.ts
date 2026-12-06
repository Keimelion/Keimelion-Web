import type { BrowserContext, Page, Request } from '@playwright/test'
import type { ListsGetItemsResponseInput, ListsGetResponseInput } from '@keimelion/sdk/schemas'
import {
  CURRENT_USER_ID,
  CURRENT_USER_RESPONSE,
  CURRENT_USER_ROUTE,
  OCCASION_TYPES_RESPONSE,
  SEND_FEEDBACK_ROUTE,
} from './support/api-fixtures'
import {
  acknowledgeConsoleErrors,
  expect,
  expectNoAccessibilityViolations,
  test,
} from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_NOT_FOUND = 404
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const LIST_ID = 'e5e5e5e5-e5e5-4e5e-8e5e-e5e5e5e5e5e5'
const DOCUMENT_NOT_FOUND_ERROR =
  'Failed to load resource: the server responded with a status of 404 (Not Found)'

const PUBLIC_LIST: ListsGetResponseInput['list'] = {
  id: LIST_ID,
  title: "Léa's birthday",
  slug: 'lea-birthday',
  description: null,
  listStatus: 'active',
  visibility: 'public',
  occasionTypeId: OCCASION_TYPES_RESPONSE.find(({ slug }) => slug === 'birthday')?.id ?? null,
  eventDate: null,
  owner: { id: CURRENT_USER_ID, email: 'lea@example.com', username: 'Léa', avatar: null },
  collaborators: [],
  tags: [],
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
  await context.addInitScript((user) => {
    localStorage.setItem('keimelion_access_token', 'e2e-access')
    localStorage.setItem('keimelion_refresh_token', 'e2e-refresh')
    localStorage.setItem('keimelion_user', JSON.stringify(user))
  }, CURRENT_USER_RESPONSE.user)
}

function isFeedbackRequest(request: Request): boolean {
  return `${request.method()} ${new URL(request.url()).pathname}` === SEND_FEEDBACK_ROUTE
}

async function sentFeedback(page: Page, send: () => Promise<void>): Promise<unknown> {
  const sent = page.waitForRequest(isFeedbackRequest)
  await send()
  return (await sent).postDataJSON()
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`feedback in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the desktop tab opens a popover, sends a note and thanks by name at 1440 px', async ({
      page,
      context,
      baseURL,
    }) => {
      await signIn(context, baseURL)
      await page.setViewportSize(DESKTOP_VIEWPORT)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/lists')

      const tab = page.getByRole('button', { name: 'Feedback', exact: true })
      await tab.click()
      const popover = page.getByRole('dialog', { name: /Tell us anything/ })
      await expect(popover.getByRole('radio', { name: 'Idea' })).toBeChecked()
      await expect(popover.getByRole('switch', { name: 'Answer me by email' })).toBeChecked()
      await expect(popover.getByText(/^My lists · Chrome · v/)).toBeVisible()
      await expectNoAccessibilityViolations(page)

      await popover.getByRole('radio', { name: 'Bug' }).click()
      await popover.getByRole('textbox', { name: 'Your message' }).fill('The tab is lovely')
      const payload = await sentFeedback(page, () =>
        popover.getByRole('button', { name: 'Send' }).click(),
      )

      expect(payload).toMatchObject({
        title: 'The tab is lovely',
        context: {
          type: 'bug',
          route: '/lists',
          page: 'my_lists',
          answerByEmail: true,
          email: 'lea@example.com',
        },
      })
      await expect(page.getByText('Thank you, Léa')).toBeVisible()
      await expectNoAccessibilityViolations(page)
      await tab.click()
      await expect(page.getByRole('dialog')).toHaveCount(0)
    })

    test('the mobile profile row opens the sheet, without any floating button at 390 px', async ({
      page,
      context,
      baseURL,
    }) => {
      await signIn(context, baseURL)
      await page.setViewportSize(MOBILE_VIEWPORT)
      await page.goto('/profile')

      await expect(page.getByRole('button', { name: 'Feedback', exact: true })).toBeHidden()
      await page.getByRole('button', { name: /Send feedback/ }).click()
      const sheet = page.getByRole('dialog', { name: /Tell us anything/ })
      await expect(sheet.getByRole('radio', { name: 'Idea' })).toBeChecked()
      await expectNoAccessibilityViolations(page)
    })

    test('the guest sheet asks for an optional email from the 404 at 390 px', async ({
      page,
      consoleErrors,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const response = await page.goto('/this-page-does-not-exist')
      expect(response?.status()).toBe(HTTP_NOT_FOUND)

      await page.getByRole('link', { name: 'Tell us what happened' }).click()
      const sheet = page.getByRole('dialog', { name: /What happened\?/ })
      await expect(sheet.getByRole('radio', { name: 'Bug' })).toBeChecked()
      await expect(sheet.getByRole('textbox', { name: 'Your email (optional)' })).toBeVisible()
      await expect(sheet.getByRole('switch')).toHaveCount(0)
      await expectNoAccessibilityViolations(page)

      const payload = await sentFeedback(page, () =>
        sheet.getByRole('button', { name: 'Send' }).click(),
      )

      expect(payload).toMatchObject({
        title: 'Error 404 · other',
        context: { type: 'bug', error: { status: 404 }, answerByEmail: false },
      })
      await expect(page.getByText('Thank you!')).toBeVisible()
      acknowledgeConsoleErrors(consoleErrors, [DOCUMENT_NOT_FOUND_ERROR])
    })
  })
}

test('an empty Browse search opens the sheet on Idea with the query', async ({ page }) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  await page.goto('/browse?q=purple%20yak')

  await page.getByRole('link', { name: "Can't find it? Tell us what you were looking for" }).click()
  const sheet = page.getByRole('dialog', { name: /Tell us anything/ })
  await expect(sheet.getByRole('radio', { name: 'Idea' })).toBeChecked()
  await expect(page).toHaveURL('/browse?q=purple%20yak')
  await sheet.getByRole('textbox', { name: 'Your message' }).fill('A purple yak plush')
  const payload = await sentFeedback(page, () =>
    sheet.getByRole('button', { name: 'Send' }).click(),
  )

  expect(payload).toMatchObject({
    context: { type: 'idea', page: 'browse', route: '/browse', search: 'purple yak' },
  })
})

test('the … menu ends with Send feedback', async ({ page, context, baseURL }) => {
  await signIn(context, baseURL)
  await page.setViewportSize(DESKTOP_VIEWPORT)
  await page.goto('/lists')

  await page.getByRole('button', { name: 'Your account' }).click()
  const items = page.getByRole('menu').getByRole('menuitem')
  await expect(items.last()).toHaveText('Send feedback')
  await items.last().click()

  await expect(page.getByRole('dialog', { name: /Tell us anything/ })).toBeVisible()
})

test('a first share asks how it went, one tap sends the mood', async ({
  page,
  context,
  baseURL,
  api,
}) => {
  await signIn(context, baseURL)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize(MOBILE_VIEWPORT)
  api.respond(CURRENT_USER_ROUTE, {
    status: HTTP_OK,
    body: { user: { ...CURRENT_USER_RESPONSE.user, createdAt: new Date().toISOString() } },
  })
  api.respond(`GET /v1/lists/${LIST_ID}`, {
    status: HTTP_OK,
    body: { list: PUBLIC_LIST } satisfies ListsGetResponseInput,
  })
  api.respond(`GET /v1/lists/${LIST_ID}/items`, {
    status: HTTP_OK,
    body: { items: [] } satisfies ListsGetItemsResponseInput,
  })
  await page.goto(`/lists/${LIST_ID}`)

  await page.getByRole('button', { name: 'Share', exact: true }).click()
  const shareSheet = page.getByRole('dialog', { name: 'Share your list' })
  await shareSheet.getByRole('button', { name: 'Copy' }).click()
  await expect(shareSheet.getByRole('button', { name: 'Copied' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'How was sharing your list?' })).toHaveCount(0)
  await page.keyboard.press('Escape')

  const card = page.getByRole('region', { name: 'How was sharing your list?' })
  await expect(card).toBeVisible()
  await expectNoAccessibilityViolations(page)
  const payload = await sentFeedback(page, () =>
    card.getByRole('button', { name: 'Happy face' }).click(),
  )

  expect(payload).toMatchObject({
    title: 'Happy · First share',
    context: { mood: 'happy', moment: 'first_share' },
  })
  await expect(card).toBeHidden()
})
