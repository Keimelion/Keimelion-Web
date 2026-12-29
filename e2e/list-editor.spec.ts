import type { Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  ListItemsUpdateResponseInput,
  ListsGetItemsResponseInput,
  ListsGetResponseInput,
  PublicListsGetResponseInput,
} from '@keimelion/sdk/schemas'
import { calendarDateIn, CURRENT_USER_ID, OCCASION_TYPES_RESPONSE } from './support/api-fixtures'
import {
  COLOR_SCHEMES,
  DESKTOP_VIEWPORT,
  MOBILE_VIEWPORT,
  VIEWPORT_BY_THEME,
} from './support/displays'
import {
  expectHeaderContrast,
  expectNoOverflow,
  forEachWidth,
  GRADIENT_ID_BY_OCCASION,
  OCCASIONS,
  TOP_BAR_LINK_SELECTOR,
} from './support/landscape-checks'
import type { MockApi } from './support/mock-api'
import { signIn } from './support/sign-in'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type ListFixture = ListsGetResponseInput['list']
type PublicListFixture = PublicListsGetResponseInput['list']
type PublicItemFixture = PublicListFixture['items'][number]

const HTTP_OK = 200
const HTTP_SERVER_ERROR = 500
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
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
const LIST_DESCRIPTION = 'Thank you for being part of it. Pick whatever you like.'
const LANDSCAPE_WIDTHS = [360, 390, 768, 1024, 1301, 1440, 1920]
const HEADER_TEXTS = {
  large: 'main h1, main h1 ~ div > button',
  small: `main header a, main header p, main header button[aria-haspopup], ${TOP_BAR_LINK_SELECTOR}`,
}

function member(id: string, username: string): NonNullable<ListFixture['owner']> {
  return { id, email: `${username.toLowerCase()}@example.com`, username, avatar: null }
}

const LIST: ListFixture = {
  id: LIST_ID,
  title: TITLE,
  slug: SLUG,
  description: null,
  visibility: 'public',
  occasionTypeId: OCCASION_TYPES_RESPONSE.find(({ slug }) => slug === 'wedding')?.id ?? null,
  eventDate: calendarDateIn(WEDDING_IN_DAYS),
  coverImage: null,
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
  personalNote: null,
  isInspiration: false,
  language: null,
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
  await signIn(context, baseURL)
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`
    const isDesktop = viewport === DESKTOP_VIEWPORT

    test(`the editor shows the list, then what's been given at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      respondWithList(api, ITEMS)
      await page.goto(`/lists/${LIST_ID}`)

      await expect(page.getByRole('heading', { level: 1, name: TITLE })).toBeVisible()
      await expect(page.getByText('2 editors · 3 items')).toBeVisible()
      await expect(itemsList(page).getByText('Monstera deliciosa', { exact: true })).toBeVisible()
      await expect(page.getByText('the red one!')).toBeVisible()
      await expect(page.locator('main').getByRole('link', { name: 'My lists' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Share', exact: true })).toBeVisible({
        visible: !isDesktop,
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

    test(`the pencil of the header opens the list details at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      respondWithList(api, ITEMS)
      await page.goto(`/lists/${LIST_ID}`)

      await expect(itemsList(page)).toBeVisible()
      await expect(page.getByRole('tab', { name: 'Guest view' })).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'More options' })).toHaveCount(0)
      await page.getByRole('button', { name: 'Edit the list details' }).click()
      await expect(page.getByRole('dialog', { name: 'Edit list' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test(`a tapped gift opens the gift dialog at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      respondWithList(api, ITEMS)
      await page.goto(`/lists/${LIST_ID}`)

      await itemsList(page)
        .getByRole('button', { name: 'Cast-iron casserole, 24 cm', exact: true })
        .click()
      const sheet = page
        .getByRole('dialog', { name: 'Edit the gift' })
        .filter({ hasText: 'Cast-iron casserole, 24 cm' })
      await expect(sheet.getByRole('textbox', { name: /Name/ })).toHaveValue(
        'Cast-iron casserole, 24 cm',
      )
      await expect(sheet.getByRole('spinbutton', { name: 'Quantity wanted' })).toHaveValue('1')
      await expect(sheet.getByRole('textbox', { name: /Note for your guests/ })).toHaveValue(
        'the red one!',
      )
      await expect(sheet.getByRole('heading', { name: 'Where to buy' })).toBeVisible()
      await expect(sheet.getByText('€89').first()).toBeVisible()
      await expect(sheet.getByText('the cheapest')).toBeVisible()
      await expect(sheet.getByRole('button', { name: 'Add a shop' })).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test(`an empty list offers ideas for its first gift at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      respondWithList(api, [])
      await page.goto(`/lists/${LIST_ID}`)

      await expect(page.getByRole('heading', { name: 'Add your first gift' })).toBeVisible()
      await expect(
        page
          .getByRole('list', { name: 'Gift ideas' })
          .getByText('Wireless headphones', { exact: true }),
      ).toBeVisible()
      await expect(page.getByRole('button', { name: 'Type it in' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Paste a link' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Add a gift', exact: true })).toHaveCount(0)
      await expectNoAccessibilityViolations(page)
    })

    for (const occasion of OCCASIONS) {
      test(`the ${occasion} landscape leaves the header readable at every width`, async ({
        page,
        api,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        respondWithList(api, ITEMS)
        const occasionTypeId =
          OCCASION_TYPES_RESPONSE.find(({ label }) => label === occasion)?.id ?? null
        api.respond(LIST_ROUTE, {
          status: HTTP_OK,
          body: {
            list: { ...LIST, occasionTypeId, description: LIST_DESCRIPTION },
          } satisfies ListsGetResponseInput,
        })
        await page.goto(`/lists/${LIST_ID}`)
        await expect(
          page.locator(`#${GRADIENT_ID_BY_OCCASION[colorScheme][occasion]}`),
        ).toBeAttached()
        const texts =
          colorScheme === 'light'
            ? { ...HEADER_TEXTS, comfortable: 'main header :is(h1, a, p, button)' }
            : HEADER_TEXTS
        await forEachWidth(page, LANDSCAPE_WIDTHS, async (width) => {
          await expectNoOverflow(page, width)
          await expectHeaderContrast(page, texts, width)
        })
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

test('a gift moves with the keyboard and its new place is saved', async ({ page, api }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  respondWithList(api, ITEMS)
  const reorderedIds = [CASSEROLE_ID, MONSTERA_ID, PLATES_ID]
  const reorderedItems = reorderedIds.flatMap((listItemId, sortOrder) =>
    ITEMS.filter(({ id }) => id === listItemId).map((listItem) => ({ ...listItem, sortOrder })),
  )
  await page.goto(`/lists/${LIST_ID}`)

  const handle = page.getByRole('button', { name: 'Move Monstera deliciosa', exact: true })
  await handle.focus()
  await page.keyboard.press('Space')
  await expect(page.getByText('Monstera deliciosa is at position 3 of 3.')).toBeAttached()
  await waitForKeyboardSensorListeners(page)
  await page.keyboard.press('ArrowUp')
  await expect(page.getByText('Monstera deliciosa is at position 2 of 3.')).toBeAttached()
  respondWithList(api, reorderedItems)
  const saved = page.waitForRequest(
    (request) =>
      request.method() === 'PUT' && request.url().endsWith(`/v1/lists/${LIST_ID}/items/order`),
  )
  await page.keyboard.press('Space')

  expect((await saved).postDataJSON()).toEqual({ listItemIds: reorderedIds })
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
  const sheet = page
    .getByRole('dialog', { name: 'Edit the gift' })
    .filter({ hasText: 'Monstera deliciosa' })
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

test('a gift is removed only after a confirmation, and a notification says so', async ({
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
  await confirm.getByRole('button', { name: 'Cancel' }).click()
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
  await page.getByRole('dialog').getByRole('button', { name: 'Remove from the list' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remove from the list' }).click()
  await expect(monstera).toBeHidden()
  await deleted
  await expect(page.getByText('Monstera deliciosa removed from the list')).toBeVisible()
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
