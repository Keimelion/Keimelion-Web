import type { Page } from '@playwright/test'
import type { ListsAddItemResponseInput } from '@keimelion/sdk/schemas'
import { OWNER_LIST, OWNER_LIST_ID, OWNER_LISTS_RESPONSE } from './support/a11y-fixtures'
import { CURRENT_USER_RESPONSE, LISTS_ROUTE } from './support/api-fixtures'
import {
  INSPIRATION_SLUG,
  INSPIRATION_TITLE,
  STROLLER_CUSTOM_URL,
  STROLLER_ID,
  STROLLER_NAME,
} from './support/public-list-fixtures'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_CREATED = 201
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const INSPIRATION_PATH = `/l/${INSPIRATION_SLUG}`
const ADD_ITEM_ROUTE = `POST /v1/lists/${OWNER_LIST_ID}/items`
const BANNER_TEXT = /Just an example, to give you ideas/

const STROLLER_ADDED: ListsAddItemResponseInput = {
  listItem: {
    id: '9d9d9d9d-9d9d-4d9d-8d9d-9d9d9d9d9d9d',
    listId: OWNER_LIST_ID,
    itemId: STROLLER_ID,
    quantityDesired: 1,
    quantityReservedTotal: 0,
    itemStatus: 'available',
    sortOrder: 1024,
    creatorNote: null,
    customName: STROLLER_NAME,
    customUrl: STROLLER_CUSTOM_URL,
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
    item: {
      id: STROLLER_ID,
      name: STROLLER_NAME,
      description: null,
      gtin: null,
      imageId: null,
      image: null,
      createdByUserId: null,
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    },
    source: null,
  },
}

function addStroller(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('button', { name: `Add ${STROLLER_NAME}` })
}

async function signIn(page: Page, baseURL: string | undefined): Promise<void> {
  await page
    .context()
    .addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
  await page.context().addInitScript((user) => {
    localStorage.setItem('keimelion_access_token', 'e2e-access')
    localStorage.setItem('keimelion_refresh_token', 'e2e-refresh')
    localStorage.setItem('keimelion_user', JSON.stringify(user))
  }, CURRENT_USER_RESPONSE.user)
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`inspiration list in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
      const size = `${String(viewport.width)} px`

      test(`a visitor sees the example with Add, without Reserve, at ${size}`, async ({ page }) => {
        await page.setViewportSize(viewport)
        await page.goto(INSPIRATION_PATH)

        await expect(page.getByRole('heading', { level: 1, name: INSPIRATION_TITLE })).toBeVisible()
        await expect(page.getByText('inspiration · Birth')).toBeVisible()
        await expect(page.getByText(BANNER_TEXT).locator('visible=true')).toBeVisible()
        await expect(page.getByRole('progressbar')).toHaveCount(0)
        await expect(page.getByRole('button', { name: /^Reserve/ })).toHaveCount(0)
        await expect(page.getByRole('button', { name: /^Add / })).toHaveCount(2)
        await expectNoAccessibilityViolations(page)

        await addStroller(page).click()
        const dialog = page.getByRole('dialog')
        const returnPath = encodeURIComponent(`${INSPIRATION_PATH}?add=${STROLLER_ID}`)
        await expect(dialog.getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
          'href',
          `/auth/signup?next=${returnPath}`,
        )
      })
    }
  })
}

test('the example list is rendered on the server', async ({ request }) => {
  const response = await request.get(INSPIRATION_PATH)
  const html = await response.text()

  expect(html).toContain(INSPIRATION_TITLE)
  expect(html).toContain(STROLLER_NAME)
  expect(html).toContain('Just an example, to give you ideas.')
})

test('a signed-in user adds a copy of an example gift to one of their lists', async ({
  page,
  baseURL,
  api,
}) => {
  await signIn(page, baseURL)
  api.respond(LISTS_ROUTE, { status: HTTP_OK, body: OWNER_LISTS_RESPONSE })
  api.respond(ADD_ITEM_ROUTE, { status: HTTP_CREATED, body: STROLLER_ADDED })
  await page.goto(INSPIRATION_PATH)

  await addStroller(page).click()
  const dialog = page.getByRole('dialog')
  const added = page.waitForRequest(
    (request) =>
      request.method() === 'POST' && request.url().endsWith(`/lists/${OWNER_LIST_ID}/items`),
  )
  await dialog.getByRole('button', { name: `Add to ${OWNER_LIST.title}` }).click()

  expect((await added).postDataJSON()).toEqual({
    itemId: STROLLER_ID,
    customName: STROLLER_NAME,
    customUrl: STROLLER_CUSTOM_URL,
    quantityDesired: 1,
  })
  await expect(page.getByText(`Added to ${OWNER_LIST.title}`)).toBeVisible()
  await expect(dialog).toBeHidden()
})

test('after signing up the add sheet reopens on the example gift', async ({
  page,
  baseURL,
  api,
}) => {
  await signIn(page, baseURL)
  api.respond(LISTS_ROUTE, { status: HTTP_OK, body: OWNER_LISTS_RESPONSE })
  await page.goto(`${INSPIRATION_PATH}?add=${STROLLER_ID}`)

  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText(STROLLER_NAME)).toBeVisible()
  await expect(page).toHaveURL(INSPIRATION_PATH)
})
