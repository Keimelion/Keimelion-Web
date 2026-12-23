import type { Page } from '@playwright/test'
import type {
  ListsGetItemsResponseInput,
  ListsGetResponseInput,
  ListsSetVisibilityResponseInput,
} from '@keimelion/sdk/schemas'
import { CURRENT_USER_ID, OCCASION_TYPES_RESPONSE } from './support/api-fixtures'
import type { MockApi } from './support/mock-api'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type ListFixture = ListsGetResponseInput['list']

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const LIST_ID = 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4'
const SLUG = '3c9sq8vk'
const TITLE = "Léa & Axel's wedding"
const LIST_ROUTE = `GET /v1/lists/${LIST_ID}`
const ITEMS_ROUTE = `GET /v1/lists/${LIST_ID}/items`
const VISIBILITY_ROUTE = `PUT /v1/lists/${LIST_ID}/visibility`
const SHORT_LINK_PATTERN = new RegExp(`^localhost:\\d+/l/${SLUG}$`)
const SHARE_URL_PATTERN = new RegExp(`^http://localhost:\\d+/l/${SLUG}$`)
const CARDS_PER_SHEET = 4

const PRIVATE_LIST: ListFixture = {
  id: LIST_ID,
  title: TITLE,
  slug: SLUG,
  description: null,
  visibility: 'private',
  occasionTypeId: OCCASION_TYPES_RESPONSE.find(({ slug }) => slug === 'wedding')?.id ?? null,
  eventDate: null,
  owner: { id: CURRENT_USER_ID, email: 'lea@example.com', username: 'Léa', avatar: null },
  collaborators: [],
  tags: [],
  personalNote: null,
  isInspiration: false,
  coverImage: null,
  language: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

const PUBLIC_LIST: ListFixture = { ...PRIVATE_LIST, visibility: 'public' }

const CASSEROLE_ID = '10000000-0000-4000-8000-000000000001'

const ITEMS: ListsGetItemsResponseInput = {
  items: [
    {
      id: CASSEROLE_ID,
      listId: LIST_ID,
      itemId: CASSEROLE_ID,
      quantityDesired: 1,
      quantityReservedTotal: 0,
      itemStatus: 'available',
      sortOrder: 1024,
      creatorNote: null,
      customName: null,
      customUrl: null,
      name: 'Cast-iron casserole',
      item: {
        id: CASSEROLE_ID,
        name: 'Cast-iron casserole',
        description: null,
        imageId: null,
        image: null,
        sources: [],
        categories: [],
        tags: [],
        createdAt: FIXTURE_TIMESTAMP,
        updatedAt: FIXTURE_TIMESTAMP,
      },
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
      addedBy: null,
    },
  ],
}

function respondWithList(api: MockApi, list: ListFixture): void {
  api.respond(LIST_ROUTE, { status: HTTP_OK, body: { list } satisfies ListsGetResponseInput })
  api.respond(ITEMS_ROUTE, { status: HTTP_OK, body: ITEMS })
}

function respondToMakePublic(api: MockApi): void {
  api.respond(VISIBILITY_ROUTE, {
    status: HTTP_OK,
    body: { list: PUBLIC_LIST } satisfies ListsSetVisibilityResponseInput,
  })
}

async function readClipboard(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText())
}

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the share sheet of a private list offers no link, then makes it public and copies it at 390 px', async ({
      page,
      api,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      respondWithList(api, PRIVATE_LIST)
      respondToMakePublic(api)
      await page.goto(`/lists/${LIST_ID}`)

      await page.getByRole('button', { name: 'Share', exact: true }).click()
      const sheet = page.getByRole('dialog', { name: 'Share your list' })
      await expect(sheet.getByRole('heading', { name: 'Private list' })).toBeVisible()
      await expect(sheet.getByRole('textbox', { name: 'Public link of your list' })).toHaveCount(0)
      await expect(sheet.getByRole('button', { name: 'QR code' })).toHaveCount(0)
      await expectNoAccessibilityViolations(page)

      await sheet.getByRole('button', { name: 'Make it public and copy the link' }).click()

      const linkField = sheet.getByRole('textbox', { name: 'Public link of your list' })
      await expect(linkField).toHaveValue(SHORT_LINK_PATTERN)
      await expect(sheet.getByText('Public', { exact: true })).toBeVisible()
      await expect(sheet.getByRole('button', { name: 'Make it private again' })).toBeVisible()
      await expect.poll(() => api.handledRequests.includes(VISIBILITY_ROUTE)).toBe(true)
      await expect.poll(() => readClipboard(page)).toMatch(SHARE_URL_PATTERN)
      await expect(page.getByText('The link is copied: paste it to your guests.')).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test('the share panel shows the link and the QR code card at 1440 px', async ({
      page,
      api,
    }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      respondWithList(api, PUBLIC_LIST)
      await page.goto(`/lists/${LIST_ID}`)

      const panel = page.getByRole('complementary', { name: 'Share' })
      await expect(panel.getByRole('textbox', { name: 'Public link of your list' })).toHaveValue(
        SHORT_LINK_PATTERN,
      )
      await expect(panel.getByText('Public', { exact: true })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Share', exact: true })).toBeHidden()
      await expectNoAccessibilityViolations(page)

      await panel.getByRole('button', { name: 'Copy' }).click()
      await expect(page.getByRole('alertdialog')).toBeHidden()
      await expect(panel.getByRole('button', { name: 'Copied' })).toBeVisible()

      await panel.getByRole('button', { name: 'QR code' }).click()
      const qrDialog = page.getByRole('dialog', { name: 'QR code for paper invites' })
      await expect(qrDialog.getByRole('img', { name: /QR code that opens/ })).toBeVisible()
      await expect(qrDialog.getByText(SHORT_LINK_PATTERN)).toBeVisible()
      await expect(qrDialog.getByRole('link', { name: 'Download PDF' })).toHaveAttribute(
        'href',
        `/lists/${LIST_ID}/print`,
      )
      await expect(qrDialog.getByRole('button', { name: 'Download PNG' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test('the print page lays out four QR cards on an A4 sheet', async ({ page, api }) => {
      await page.addInitScript(() => {
        window.print = (): void => {
          document.body.dataset.printed = 'true'
        }
      })
      respondWithList(api, PUBLIC_LIST)
      await page.goto(`/lists/${LIST_ID}/print`)

      await expect(page.getByRole('heading', { level: 1, name: 'Your QR cards' })).toBeVisible()
      await expect(page.getByRole('img', { name: /QR code that opens/ })).toHaveCount(1)
      await expect(page.locator('figure')).toHaveCount(CARDS_PER_SHEET)
      await expect(page.getByRole('navigation')).toHaveCount(0)
      await expectNoAccessibilityViolations(page)

      await page.getByRole('button', { name: 'Print or save as PDF' }).click()
      await expect(page.locator('body')).toHaveAttribute('data-printed', 'true')
    })
  })
}

test('the native share sheet opens with the list link on a phone that has one', async ({
  page,
  api,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: (data: ShareData): Promise<void> => {
        document.body.dataset.sharedUrl = data.url ?? ''
        return Promise.resolve()
      },
    })
  })
  await page.setViewportSize(MOBILE_VIEWPORT)
  respondWithList(api, PUBLIC_LIST)
  await page.goto(`/lists/${LIST_ID}`)

  await page.getByRole('button', { name: 'Share', exact: true }).click()
  const sheet = page.getByRole('dialog', { name: 'Share your list' })
  await sheet.getByRole('button', { name: 'Share', exact: true }).click()

  await expect(page.locator('body')).toHaveAttribute('data-shared-url', SHARE_URL_PATTERN)
})

test('the print page warns that a private list cannot be scanned yet', async ({ page, api }) => {
  respondWithList(api, PRIVATE_LIST)
  await page.goto(`/lists/${LIST_ID}/print`)

  await expect(
    page.getByRole('complementary', { name: 'Your list is still private' }),
  ).toBeVisible()
})
