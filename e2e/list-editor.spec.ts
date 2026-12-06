import type { Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  ListItemsUpdateResponseInput,
  ListsGetItemsResponseInput,
  ListsDuplicateResponseInput,
  ListsGetResponseInput,
  PublicListsGetResponseInput,
} from '@keimelion/sdk/schemas'
import { CURRENT_USER_ID, OCCASION_TYPES_RESPONSE } from './support/api-fixtures'
import type { MockApi } from './support/mock-api'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type ListFixture = ListsGetResponseInput['list']
type PublicListFixture = PublicListsGetResponseInput['list']
type PublicItemFixture = PublicListFixture['items'][number]

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_SERVER_ERROR = 500
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const MS_PER_DAY = 24 * 60 * 60 * 1000
const CALENDAR_DATE_LENGTH = 10
const WEDDING_IN_DAYS = 200
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const LIST_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
const SLUG = 'lea-axel-wedding'
const AXEL_ID = '2b3c4d5e-6f70-4812-9a3b-4c5d6e7f8091'
const TITLE = "Léa & Axel's wedding"
const LIST_ROUTE = `GET /v1/lists/${LIST_ID}`
const ITEMS_ROUTE = `GET /v1/lists/${LIST_ID}/items`
const CASSEROLE_ID = '10000000-0000-4000-8000-000000000001'
const PLATES_ID = '10000000-0000-4000-8000-000000000002'
const MONSTERA_ID = '10000000-0000-4000-8000-000000000003'
const SORT_ORDER_STEP = 1024
const HTTP_CREATED = 201
const HTTP_TOO_MANY_REQUESTS = 429
const COPY_ID = 'f6f6f6f6-f6f6-4f6f-8f6f-f6f6f6f6f6f6'
const COPY_TITLE = `${TITLE} (copy)`
const DUPLICATE_ROUTE = `POST /v1/lists/${LIST_ID}/duplicate`

function member(id: string, username: string): NonNullable<ListFixture['owner']> {
  return { id, email: `${username.toLowerCase()}@example.com`, username, avatar: null }
}

function calendarDateIn(days: number): string {
  return new Date(Date.now() + days * MS_PER_DAY).toISOString().slice(0, CALENDAR_DATE_LENGTH)
}

const LIST: ListFixture = {
  id: LIST_ID,
  title: TITLE,
  slug: SLUG,
  description: null,
  listStatus: 'active',
  visibility: 'public',
  occasionTypeId: OCCASION_TYPES_RESPONSE.find(({ slug }) => slug === 'wedding')?.id ?? null,
  eventDate: calendarDateIn(WEDDING_IN_DAYS),
  owner: member(CURRENT_USER_ID, 'Léa'),
  collaborators: [
    {
      inviteId: null,
      user: member(AXEL_ID, 'Axel'),
      invitedEmail: null,
      status: 'accepted',
      role: 'editor',
      expiresAt: null,
    },
  ],
  tags: [{ id: '20000000-0000-4000-8000-000000000001', name: 'kitchen', slug: 'kitchen' }],
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
}

interface ItemInput {
  id: string
  name: string
  sortOrder: number
  quantityDesired: number
  quantityReservedTotal: number
  creatorNote: string | null
  prices: string[]
}

function item(input: ItemInput): PublicItemFixture {
  return {
    id: input.id,
    listId: LIST_ID,
    itemId: input.id,
    quantityDesired: input.quantityDesired,
    quantityReservedTotal: input.quantityReservedTotal,
    itemStatus: input.quantityReservedTotal >= input.quantityDesired ? 'reserved' : 'available',
    sortOrder: input.sortOrder,
    creatorNote: input.creatorNote,
    customName: null,
    customUrl: null,
    name: input.name,
    item: {
      id: input.id,
      name: input.name,
      description: null,
      imageId: null,
      image: null,
      sources: input.prices.map((price, position) => ({
        id: `30000000-0000-4000-8000-00000000000${String(position)}`,
        itemId: input.id,
        shopId: null,
        shop: null,
        sourceUrl: null,
        price,
        currency: 'EUR',
        createdAt: FIXTURE_TIMESTAMP,
        updatedAt: FIXTURE_TIMESTAMP,
      })),
      categories: [],
      tags: [],
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    },
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  }
}

const ITEMS: PublicItemFixture[] = [
  item({
    id: CASSEROLE_ID,
    name: 'Cast-iron casserole, 24 cm',
    sortOrder: SORT_ORDER_STEP,
    quantityDesired: 1,
    quantityReservedTotal: 1,
    creatorNote: 'the red one!',
    prices: ['89.00', '95.00'],
  }),
  item({
    id: PLATES_ID,
    name: 'Stoneware dinner plates',
    sortOrder: SORT_ORDER_STEP * 2,
    quantityDesired: 6,
    quantityReservedTotal: 4,
    creatorNote: null,
    prices: ['24.00'],
  }),
  item({
    id: MONSTERA_ID,
    name: 'Monstera deliciosa',
    sortOrder: SORT_ORDER_STEP * 3,
    quantityDesired: 1,
    quantityReservedTotal: 0,
    creatorNote: null,
    prices: ['39.00'],
  }),
]

function editorItems(items: PublicItemFixture[]): ListsGetItemsResponseInput {
  return { items: items.map((listItem) => ({ ...listItem, addedBy: null })) }
}

const SERVER_ERROR_BODY: ApiErrorBodyInput = {
  message: 'Internal error',
  code: 'INTERNAL_ERROR',
  metadata: {},
}

function respondWithList(api: MockApi, items: PublicItemFixture[]): void {
  api.respond(LIST_ROUTE, { status: HTTP_OK, body: { list: LIST } satisfies ListsGetResponseInput })
  api.respond(ITEMS_ROUTE, { status: HTTP_OK, body: editorItems(items) })
}

function respondWithCopy(api: MockApi): void {
  const copy: ListFixture = {
    ...LIST,
    id: COPY_ID,
    title: COPY_TITLE,
    slug: 'p4wd8ht2',
    visibility: 'private',
    eventDate: null,
    collaborators: [],
  }
  api.respond(DUPLICATE_ROUTE, {
    status: HTTP_CREATED,
    body: { list: copy } satisfies ListsDuplicateResponseInput,
  })
  api.respond(`GET /v1/lists/${COPY_ID}`, {
    status: HTTP_OK,
    body: { list: copy } satisfies ListsGetResponseInput,
  })
  api.respond(`GET /v1/lists/${COPY_ID}/items`, { status: HTTP_OK, body: editorItems(ITEMS) })
}

async function openDuplicateDialog(page: Page): Promise<ReturnType<Page['getByRole']>> {
  await page.getByRole('button', { name: 'More options' }).click()
  await page.getByRole('menuitem', { name: 'Duplicate' }).click()
  const dialog = page.getByRole('dialog', { name: 'Duplicate this list' })
  await expect(dialog).toBeVisible()
  return dialog
}

async function waitForKeyboardSensorListeners(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        setTimeout(resolve)
      }),
  )
}

function itemsList(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('list', { name: 'Gifts on this list' })
}

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
      const size = `${String(viewport.width)} px`
      const isDesktop = viewport === DESKTOP_VIEWPORT

      test(`the editor shows the list, then what's been given at ${size}`, async ({
        page,
        api,
      }) => {
        await page.setViewportSize(viewport)
        respondWithList(api, ITEMS)
        await page.goto(`/lists/${LIST_ID}`)

        await expect(page.getByRole('heading', { level: 1, name: TITLE })).toBeVisible()
        await expect(page.getByText('you · owner')).toBeVisible()
        await expect(page.getByText('2 editors · 3 items')).toBeVisible()
        await expect(itemsList(page).getByText('Monstera deliciosa', { exact: true })).toBeVisible()
        await expect(page.getByText('the red one!')).toBeVisible()
        await expect(page.getByRole('link', { name: 'My lists' }).first()).toBeVisible()
        await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible({
          visible: isDesktop,
        })
        await expect(page.getByText('or paste a product link anywhere on the page')).toBeVisible({
          visible: isDesktop,
        })
        await expect(page.getByRole('heading', { name: 'Share' })).toBeVisible({
          visible: isDesktop,
        })
        await expect(page.getByText('4 of 6 given')).toBeHidden()
        await expectNoAccessibilityViolations(page)

        await page.getByRole('switch', { name: /Show what's been given/ }).click()
        await expect(page.getByText('4 of 6 given').locator('visible=true')).toBeVisible()
        await expectNoAccessibilityViolations(page)
      })

      test(`the guest view previews the public page at ${size}`, async ({ page, api }) => {
        await page.setViewportSize(viewport)
        respondWithList(api, ITEMS)
        await page.goto(`/lists/${LIST_ID}`)

        await expect(itemsList(page)).toBeVisible()
        await page.getByRole('tab', { name: 'Guest view' }).click()
        await expect(page.getByRole('tab', { name: 'Guest view' })).toHaveAttribute(
          'aria-selected',
          'true',
        )
        await expect(page.getByText(/Exactly what your guests see/)).toBeVisible()
        await expect(page.getByText("we're getting married!")).toBeVisible()
        const reserveButtons = page.getByRole('button', { name: 'Reserve' })
        await expect(reserveButtons).toHaveCount(ITEMS.length)
        await expect(reserveButtons.first()).toBeDisabled()
        await expect(page.getByText(/given/)).toHaveCount(0)
        await expectNoAccessibilityViolations(page)
      })

      test(`a tapped gift opens the gift dialog at ${size}`, async ({ page, api }) => {
        await page.setViewportSize(viewport)
        respondWithList(api, ITEMS)
        await page.goto(`/lists/${LIST_ID}`)

        await itemsList(page)
          .getByRole('button', { name: 'Cast-iron casserole, 24 cm', exact: true })
          .click()
        const sheet = page.getByRole('dialog', { name: 'Cast-iron casserole, 24 cm' })
        await expect(sheet.getByRole('textbox', { name: /Name/ })).toHaveValue(
          'Cast-iron casserole, 24 cm',
        )
        await expect(sheet.getByRole('spinbutton', { name: 'Quantity wanted' })).toHaveValue('1')
        await expect(sheet.getByRole('textbox', { name: /Note for your guests/ })).toHaveValue(
          'the red one!',
        )
        await expect(sheet.getByRole('heading', { name: 'Where to buy' })).toBeVisible()
        await expect(sheet.getByText('€89')).toBeVisible()
        await expect(sheet.getByRole('textbox', { name: /Your link/ })).toBeVisible()
        await expectNoAccessibilityViolations(page)
      })

      test(`an empty list invites the first wish at ${size}`, async ({ page, api }) => {
        await page.setViewportSize(viewport)
        respondWithList(api, [])
        await page.goto(`/lists/${LIST_ID}`)

        const heading = isDesktop
          ? 'Add gifts from any shop in one click'
          : 'Your list is waiting for its first wish'
        await expect(page.getByRole('heading', { name: heading })).toBeVisible()
        await expect(page.getByRole('button', { name: 'Add a gift' }).first()).toBeVisible()
        await expect(page.getByRole('button', { name: 'Add it by hand' })).toHaveCount(0)
        await expectNoAccessibilityViolations(page)
      })
    }

    for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
      const size = `${String(viewport.width)} px`

      test(`the owner duplicates the list from the … menu, then lands in the copy at ${size}`, async ({
        page,
        api,
      }) => {
        await page.setViewportSize(viewport)
        respondWithList(api, ITEMS)
        respondWithCopy(api)
        await page.goto(`/lists/${LIST_ID}`)

        const dialog = await openDuplicateDialog(page)
        await expect(dialog.getByRole('textbox', { name: 'Name of the copy' })).toHaveValue(
          COPY_TITLE,
        )
        await expectNoAccessibilityViolations(page)
        const duplicated = page.waitForRequest(
          (request) => request.method() === 'POST' && request.url().endsWith('/duplicate'),
        )
        await dialog.getByRole('button', { name: 'Duplicate' }).click()

        expect((await duplicated).postDataJSON()).toEqual({ title: COPY_TITLE })
        await expect(page).toHaveURL(`/lists/${COPY_ID}`)
        await expect(page.getByRole('heading', { level: 1, name: COPY_TITLE })).toBeVisible()
        await expect(page.getByText(`“${COPY_TITLE}” is ready in your lists`)).toBeVisible()
      })
    }

    test('a failed load shows the error state, then Try again loads the list', async ({
      page,
      api,
      consoleErrors,
    }) => {
      api.respond(LIST_ROUTE, { status: HTTP_SERVER_ERROR, body: SERVER_ERROR_BODY })
      await page.goto(`/lists/${LIST_ID}`)

      await expect(
        page.getByRole('heading', { name: 'The items got lost on the way' }),
      ).toBeVisible()
      await expectNoAccessibilityViolations(page)

      respondWithList(api, ITEMS)
      await page.getByRole('button', { name: 'Try again' }).click()
      await expect(page.getByRole('heading', { level: 1, name: TITLE })).toBeVisible()
      expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
      consoleErrors.length = 0
    })
  })
}

test('a duplicate refused by the rate limit is explained in the dialog', async ({
  page,
  api,
  consoleErrors,
}) => {
  respondWithList(api, ITEMS)
  api.respond(DUPLICATE_ROUTE, {
    status: HTTP_TOO_MANY_REQUESTS,
    body: { message: 'Too many requests', code: 'RATE_LIMIT_EXCEEDED', metadata: {} },
  })
  await page.goto(`/lists/${LIST_ID}`)

  const dialog = await openDuplicateDialog(page)
  await dialog.getByRole('button', { name: 'Duplicate' }).click()

  await expect(dialog.getByRole('alert')).toHaveText(
    "You've made several copies in a row. Wait a minute, then try again.",
  )
  await expect(page).toHaveURL(`/lists/${LIST_ID}`)
  expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
  consoleErrors.length = 0
})

test('a gift moves with the keyboard and its new place is saved', async ({ page, api }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  respondWithList(api, ITEMS)
  const movedSortOrder = SORT_ORDER_STEP * 1.5
  const reorderedItems = ITEMS.map((listItem) =>
    listItem.id === MONSTERA_ID ? { ...listItem, sortOrder: movedSortOrder } : listItem,
  ).sort((first, second) => (first.sortOrder ?? 0) - (second.sortOrder ?? 0))
  const updated: ListItemsUpdateResponseInput = {
    listItem: {
      id: MONSTERA_ID,
      listId: LIST_ID,
      itemId: MONSTERA_ID,
      quantityDesired: 1,
      quantityReservedTotal: 0,
      itemStatus: 'available',
      sortOrder: movedSortOrder,
      creatorNote: null,
      customName: null,
      customUrl: null,
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
    },
  }
  api.respond(`PATCH /v1/list-items/${MONSTERA_ID}`, { status: HTTP_OK, body: updated })
  await page.goto(`/lists/${LIST_ID}`)

  const handle = page.getByRole('button', { name: 'Move Monstera deliciosa', exact: true })
  await handle.focus()
  await page.keyboard.press('Space')
  await expect(page.getByText('Monstera deliciosa is at position 3 of 3.')).toBeAttached()
  await waitForKeyboardSensorListeners(page)
  await page.keyboard.press('ArrowUp')
  await expect(page.getByText('Monstera deliciosa is at position 2 of 3.')).toBeAttached()
  respondWithList(api, reorderedItems)
  await page.keyboard.press('Space')

  await expect
    .poll(() => api.handledRequests.includes(`PATCH /v1/list-items/${MONSTERA_ID}`))
    .toBe(true)
  await expect(itemsList(page).getByRole('listitem').nth(1)).toContainText('Monstera deliciosa')
})

test('an edited gift is saved and shows its new note at once', async ({ page, api }) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  respondWithList(api, ITEMS)
  api.respond(`PATCH /v1/list-items/${MONSTERA_ID}`, {
    status: HTTP_OK,
    body: { listItem: savedListItem(MONSTERA_ID, 'for the living room') },
  })
  await page.goto(`/lists/${LIST_ID}`)

  await itemsList(page).getByRole('button', { name: 'Monstera deliciosa', exact: true }).click()
  const sheet = page.getByRole('dialog', { name: 'Monstera deliciosa' })
  await sheet.getByRole('textbox', { name: /Note for your guests/ }).fill('for the living room')
  const saved = page.waitForRequest(
    (request) =>
      request.method() === 'PATCH' && request.url().endsWith(`/v1/list-items/${MONSTERA_ID}`),
  )
  respondWithList(
    api,
    ITEMS.map((listItem) =>
      listItem.id === MONSTERA_ID ? { ...listItem, creatorNote: 'for the living room' } : listItem,
    ),
  )
  await sheet.getByRole('button', { name: 'Save' }).click()

  expect((await saved).postDataJSON()).toEqual({
    customName: null,
    quantityDesired: 1,
    creatorNote: 'for the living room',
    customUrl: null,
  })
  await expect(sheet).toBeHidden()
  await expect(itemsList(page).getByText('for the living room')).toBeVisible()
})

test('a removed gift comes back on Undo, and is deleted once the undo window is over', async ({
  page,
  api,
}) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  respondWithList(api, ITEMS)
  api.respond(`DELETE /v1/list-items/${MONSTERA_ID}`, {
    status: HTTP_OK,
    body: { message: 'Item removed from list' },
  })
  await page.goto(`/lists/${LIST_ID}`)

  const monstera = itemsList(page).getByRole('button', { name: 'Monstera deliciosa', exact: true })
  await itemsList(page).getByRole('button', { name: 'Remove Monstera deliciosa' }).click()
  const confirm = page.getByRole('alertdialog', { name: 'Remove Monstera deliciosa?' })
  await expectNoAccessibilityViolations(page)
  await confirm.getByRole('button', { name: 'Remove' }).click()
  await expect(monstera).toBeHidden()
  await expect(page.getByText('Monstera deliciosa removed from the list')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(monstera).toBeVisible()
  expect(api.handledRequests).not.toContain(`DELETE /v1/list-items/${MONSTERA_ID}`)

  await monstera.click()
  const deleted = page.waitForRequest(
    (request) =>
      request.method() === 'DELETE' && request.url().endsWith(`/v1/list-items/${MONSTERA_ID}`),
  )
  respondWithList(
    api,
    ITEMS.filter(({ id }) => id !== MONSTERA_ID),
  )
  await page.getByRole('dialog').getByRole('button', { name: 'Remove' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remove' }).click()
  await expect(monstera).toBeHidden()
  await deleted
  await expect(page.getByText('2 editors · 2 items')).toBeVisible()
})

function savedListItem(
  listItemId: string,
  creatorNote: string,
): ListItemsUpdateResponseInput['listItem'] {
  return {
    id: listItemId,
    listId: LIST_ID,
    itemId: listItemId,
    quantityDesired: 1,
    quantityReservedTotal: 0,
    itemStatus: 'available',
    sortOrder: SORT_ORDER_STEP * 3,
    creatorNote,
    customName: null,
    customUrl: null,
    createdAt: FIXTURE_TIMESTAMP,
    updatedAt: FIXTURE_TIMESTAMP,
  }
}
