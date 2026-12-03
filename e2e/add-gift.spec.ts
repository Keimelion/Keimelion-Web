import type { Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  CategoriesListResponseInput,
  ListItemsUpdateResponseInput,
  ListsAddItemFromUrlResponseInput,
  ListsAddItemResponseInput,
  ListsGetResponseInput,
  PublicListsGetResponseInput,
} from '@keimelion/sdk/schemas'
import { CURRENT_USER_ID } from './support/api-fixtures'
import type { MockApi } from './support/mock-api'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type PublicItemFixture = PublicListsGetResponseInput['list']['items'][number]

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_CONFLICT = 409
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const LIST_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
const SLUG = 'kei-206-smoke'
const TITLE = 'Our first flat'
const LIST_ROUTE = `GET /v1/lists/${LIST_ID}`
const ITEMS_ROUTE = `GET /v1/public/lists/${SLUG}`
const PREVIEW_ROUTE = `POST /v1/lists/${LIST_ID}/items/from-url`
const ADD_ROUTE = `POST /v1/lists/${LIST_ID}/items`
const CATEGORIES_ROUTE = 'GET /v1/categories'
const PRODUCT_URL = 'https://sonora-audio.example/headphones-studio'
const HEADPHONES = 'Studio Wireless Headphones'
const HEADPHONES_ID = '10000000-0000-4000-8000-000000000001'
const TECH_ID = '40000000-0000-4000-8000-000000000001'

const LIST: ListsGetResponseInput['list'] = {
  id: LIST_ID,
  title: TITLE,
  slug: SLUG,
  description: null,
  listStatus: 'active',
  visibility: 'private',
  occasionTypeId: null,
  eventDate: null,
  owner: { id: CURRENT_USER_ID, email: 'lea@example.com', username: 'Léa', avatar: null },
  collaborators: [],
  tags: [],
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

const HEADPHONES_ITEM: PublicItemFixture = {
  id: HEADPHONES_ID,
  listId: LIST_ID,
  itemId: HEADPHONES_ID,
  quantityDesired: 1,
  quantityReservedTotal: 0,
  itemStatus: 'available',
  sortOrder: 1024,
  creatorNote: 'the black one, please!',
  customName: null,
  customUrl: null,
  name: HEADPHONES,
  item: {
    id: HEADPHONES_ID,
    name: HEADPHONES,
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
}

const CATEGORIES: CategoriesListResponseInput = {
  categories: [
    { id: TECH_ID, parentId: null, name: 'Tech', slug: 'electronics', depth: 0, children: [] },
  ],
}

const DRAFT: ListsAddItemFromUrlResponseInput = {
  draft: {
    name: HEADPHONES,
    sourceUrl: PRODUCT_URL,
    price: '149.00',
    currency: 'EUR',
    categories: [TECH_ID],
    tags: ['music'],
  },
}

const LIST_ITEM: ListItemsUpdateResponseInput['listItem'] = {
  id: HEADPHONES_ID,
  listId: LIST_ID,
  itemId: HEADPHONES_ID,
  quantityDesired: 1,
  quantityReservedTotal: 0,
  itemStatus: 'available',
  sortOrder: 1024,
  creatorNote: null,
  customName: null,
  customUrl: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

const ADDED: ListsAddItemResponseInput = {
  listItem: {
    ...LIST_ITEM,
    item: {
      id: HEADPHONES_ID,
      name: HEADPHONES,
      description: null,
      gtin: null,
      imageId: null,
      image: null,
      createdByUserId: CURRENT_USER_ID,
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    },
    source: null,
  },
}

const ALREADY_IN_LIST: ApiErrorBodyInput = {
  message: 'Already in this list',
  code: 'LIST_ITEM_ALREADY_EXISTS',
  metadata: { listItemId: HEADPHONES_ID, quantityDesired: 1 },
}

function publicList(items: PublicItemFixture[]): PublicListsGetResponseInput {
  return {
    list: {
      id: LIST_ID,
      title: TITLE,
      slug: SLUG,
      description: null,
      listStatus: 'active',
      occasionTypeId: null,
      eventDate: null,
      owner: { id: CURRENT_USER_ID, username: 'Léa', avatar: null },
      tags: [],
      items,
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    },
  }
}

function respondWithList(api: MockApi, items: PublicItemFixture[]): void {
  api.respond(LIST_ROUTE, { status: HTTP_OK, body: { list: LIST } satisfies ListsGetResponseInput })
  api.respond(ITEMS_ROUTE, { status: HTTP_OK, body: publicList(items) })
  api.respond(CATEGORIES_ROUTE, { status: HTTP_OK, body: CATEGORIES })
  api.respond(PREVIEW_ROUTE, { status: HTTP_OK, body: DRAFT })
}

async function openAddGift(page: Page, isDesktop: boolean): Promise<void> {
  const opener = isDesktop ? 'Add a gift' : 'Paste a product link'
  await page.getByRole('button', { name: opener, exact: true }).first().click()
}

test.use({ reducedMotion: 'reduce' })

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
      const size = `${String(viewport.width)} px`
      const isDesktop = viewport === DESKTOP_VIEWPORT

      test(`a gift is added from a link at ${size}`, async ({ page, api }) => {
        await page.setViewportSize(viewport)
        respondWithList(api, [])
        await page.goto(`/lists/${LIST_ID}`)

        await openAddGift(page, isDesktop)
        const dialog = page.getByRole('dialog', { name: 'Add a gift' })
        await expect(dialog).toBeVisible()
        await expect(dialog.getByRole('tab', { name: 'From a link' })).toBeVisible({
          visible: isDesktop,
        })
        await expectNoAccessibilityViolations(page)

        await dialog.getByRole('textbox', { name: 'Product link' }).fill(PRODUCT_URL)
        await dialog.getByRole('button', { name: 'Read the page' }).click()
        await expect(dialog.getByRole('textbox', { name: 'Name' })).toHaveValue(HEADPHONES)
        await expect(dialog.getByRole('button', { name: /More details/ })).toContainText('Tech')
        await dialog
          .getByRole('textbox', { name: /Note for your guests/ })
          .fill('the black one, please!')
        await expectNoAccessibilityViolations(page)

        api.respond(ADD_ROUTE, { status: HTTP_CREATED, body: ADDED })
        api.respond(ITEMS_ROUTE, { status: HTTP_OK, body: publicList([HEADPHONES_ITEM]) })
        await dialog.getByRole('button', { name: 'Add to the list' }).click()

        await expect(dialog).toBeHidden()
        await expect(page.getByText(`${HEADPHONES} added`)).toBeVisible()
        await expect(
          page.getByRole('list', { name: 'Gifts on this list' }).getByText(HEADPHONES),
        ).toBeVisible()
      })
    }
  })
}

test('a gift is added by hand on mobile', async ({ page, api }) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  respondWithList(api, [])
  await page.goto(`/lists/${LIST_ID}`)

  await page.getByRole('button', { name: 'Add it by hand' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add a gift' })
  await dialog.getByRole('button', { name: 'Add to the list' }).click()
  await expect(dialog.getByText('Give the gift a name.')).toBeVisible()
  await expect(dialog.getByRole('group', { name: 'Category' })).toBeVisible()
  await expectNoAccessibilityViolations(page)

  await dialog.getByRole('textbox', { name: 'Name' }).fill('A weekend in Lisbon')
  api.respond(ADD_ROUTE, { status: HTTP_CREATED, body: ADDED })
  await dialog.getByRole('button', { name: 'Add to the list' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('A weekend in Lisbon added')).toBeVisible()
})

test('pasting a link on the desktop page opens the preview, and a duplicate offers a new quantity', async ({
  page,
  api,
  consoleErrors,
}) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  respondWithList(api, [HEADPHONES_ITEM])
  await page.goto(`/lists/${LIST_ID}`)
  await expect(page.getByRole('list', { name: 'Gifts on this list' })).toBeVisible()

  await page.evaluate((url) => {
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', { value: { getData: () => url } })
    document.body.dispatchEvent(event)
  }, PRODUCT_URL)
  const dialog = page.getByRole('dialog', { name: 'Add a gift' })
  await expect(dialog.getByRole('textbox', { name: 'Name' })).toHaveValue(HEADPHONES)

  api.respond(ADD_ROUTE, { status: HTTP_CONFLICT, body: ALREADY_IN_LIST })
  await dialog.getByRole('button', { name: 'Add to the list' }).click()
  const prompt = page.getByRole('dialog', { name: 'Already on your list' })
  await expect(prompt.getByRole('spinbutton', { name: 'Quantity wanted' })).toHaveValue('2')
  await expectNoAccessibilityViolations(page)

  api.respond(`PATCH /v1/list-items/${HEADPHONES_ID}`, {
    status: HTTP_OK,
    body: { listItem: { ...LIST_ITEM, quantityDesired: 2 } } satisfies ListItemsUpdateResponseInput,
  })
  await prompt.getByRole('button', { name: 'Update the quantity' }).click()
  await expect(prompt).toBeHidden()
  await expect(page.getByText('Quantity updated: ×2')).toBeVisible()
  expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
  consoleErrors.length = 0
})
