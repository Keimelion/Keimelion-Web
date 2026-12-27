import type { BrowserContext, Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  ListsAddItemResponseInput,
  ListsGetItemsResponseInput,
  ListsListResponseInput,
} from '@keimelion/sdk/schemas'
import { OWNER_LIST_ITEMS_RESPONSE } from './support/a11y-fixtures'
import {
  CURRENT_USER_ROUTE,
  CATALOG_RESPONSE,
  CATALOG_ROUTE,
  CATEGORIES_ROUTE,
  CURRENT_USER_ID,
  CURRENT_USER_RESPONSE,
  HEADPHONES_ITEM,
  HEADPHONES_ITEM_ID,
  LISTS_ROUTE,
  OCCASION_TYPES_RESPONSE,
  OUTDOORS_CATEGORY,
} from './support/api-fixtures'
import {
  FULL_GRID_RESPONSE,
  ROOT_CATEGORIES_RESPONSE,
  ROOT_CATEGORY_NAMES,
} from './support/catalog-fixtures'
import { COLOR_SCHEMES, VIEWPORT_BY_THEME } from './support/displays'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type ListFixture = ListsListResponseInput['items'][number]

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_SERVER_ERROR = 500
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const WEDDING_LIST_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
const PARTY_LIST_ID = 'e5e5e5e5-e5e5-4e5e-8e5e-e5e5e5e5e5e5'
const WEDDING_TITLE = "Léa & Axel's wedding"
const PARTY_TITLE = 'Ben turns 6'
const HEADPHONES_NAME = HEADPHONES_ITEM.name
const CANDLES_NAME = 'Beeswax candles, set of 3'
const WEDDING_ITEMS_ROUTE = `GET /v1/lists/${WEDDING_LIST_ID}/items`
const ADD_ITEM_ROUTE = `POST /v1/lists/${WEDDING_LIST_ID}/items`

const SERVER_ERROR_BODY: ApiErrorBodyInput = {
  message: 'Internal error',
  code: 'INTERNAL_ERROR',
  metadata: {},
}

const WEDDING_LIST: ListFixture = {
  id: WEDDING_LIST_ID,
  title: WEDDING_TITLE,
  slug: 'lea-axel-wedding',
  description: null,
  visibility: 'private',
  occasionTypeId: OCCASION_TYPES_RESPONSE[0]?.id ?? null,
  eventDate: null,
  coverImage: null,
  owner: { id: CURRENT_USER_ID, email: 'lea@example.com', username: 'Léa', avatar: null },
  collaborators: [],
  tags: [],
  personalNote: null,
  isInspiration: false,
  language: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
  itemCount: 0,
}

const PARTY_LIST: ListFixture = {
  ...WEDDING_LIST,
  id: PARTY_LIST_ID,
  title: PARTY_TITLE,
  slug: 'ben-turns-6',
  occasionTypeId: OCCASION_TYPES_RESPONSE[2]?.id ?? null,
}

const TWO_LISTS_RESPONSE: ListsListResponseInput = {
  items: [WEDDING_LIST, PARTY_LIST],
  pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
}

const HEADPHONES_IN_WEDDING: ListsGetItemsResponseInput = {
  items: OWNER_LIST_ITEMS_RESPONSE.items.slice(0, 1).map((listItem) => ({
    ...listItem,
    listId: WEDDING_LIST_ID,
    itemId: HEADPHONES_ITEM_ID,
  })),
}

function addedTo(listId: string): ListsAddItemResponseInput {
  return {
    listItem: {
      id: '9c9c9c9c-9c9c-4c9c-8c9c-9c9c9c9c9c9c',
      listId,
      itemId: HEADPHONES_ITEM_ID,
      quantityDesired: 1,
      quantityReservedTotal: 0,
      itemStatus: 'available',
      sortOrder: 1024,
      creatorNote: null,
      customName: null,
      customUrl: null,
      createdAt: FIXTURE_TIMESTAMP,
      updatedAt: FIXTURE_TIMESTAMP,
      item: {
        id: HEADPHONES_ITEM_ID,
        name: HEADPHONES_NAME,
        description: HEADPHONES_ITEM.description,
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
}

async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
  await context.addInitScript((user) => {
    localStorage.setItem('keimelion_access_token', 'e2e-access')
    localStorage.setItem('keimelion_refresh_token', 'e2e-refresh')
    localStorage.setItem('keimelion_user', JSON.stringify(user))
  }, CURRENT_USER_RESPONSE.user)
}

function addButton(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('button', { name: `Add ${HEADPHONES_NAME} to a list` })
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`

    test(`a visitor's home shows the landing sections and sends the call to action to sign up at ${size}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.goto('/')

      await expect(page.getByRole('heading', { level: 1, name: /you keep/ })).toBeVisible()
      for (const sectionTitle of [
        /Create the list for your event/,
        /Invite your other half/,
        /Add what you wish for/,
        /Share the link with your guests/,
        /Wrapped & sent/,
      ]) {
        await expect(page.getByRole('region', { name: sectionTitle })).toBeVisible()
      }
      await expect(page.getByRole('region', { name: /Free\./ })).toBeVisible()
      await expect(page.getByText('Coming soon')).toHaveCount(0)
      await expect(page.getByRole('link', { name: 'Create my list' }).first()).toHaveAttribute(
        'href',
        `/auth/signup?next=${encodeURIComponent('/lists/new')}`,
      )
      await expectNoAccessibilityViolations(page)
    })

    test(`browse opens the product pop-in at ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/browse')

      await page.getByRole('button', { name: HEADPHONES_NAME, exact: true }).click()
      const dialog = page.getByRole('dialog', { name: HEADPHONES_NAME })
      await expect(dialog.getByText('Sonora Audio')).toBeVisible()
      await expect(dialog.getByText('Over-ear, 30 hours of battery')).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test(`browse combines a category, a budget and a sort, restored on reload at ${size}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.goto('/browse')

      await expect(page.getByRole('heading', { level: 1, name: /A gift for/ })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Popular right now' })).toBeVisible()
      await expect(page.getByRole('button', { name: CANDLES_NAME, exact: true })).toBeVisible()
      await expectNoAccessibilityViolations(page)

      await page.getByRole('button', { name: 'Tech', exact: true }).click()
      await expect(page).toHaveURL('/en/browse?category=tech')
      await expect(page.getByRole('heading', { level: 1, name: 'Tech' })).toBeVisible()
      await expect(page.getByRole('button', { name: CANDLES_NAME, exact: true })).toBeHidden()
      await page.getByRole('button', { name: '€100 and up' }).click()
      await expect(page).toHaveURL('/en/browse?category=tech&budget=over-100')
      await page.getByRole('combobox', { name: 'Sort' }).click()
      await page.getByRole('option', { name: 'New arrivals' }).click()
      await expect(page).toHaveURL('/en/browse?category=tech&budget=over-100&sort=newest')

      await page.reload()
      await expect(page.getByRole('button', { name: 'Tech', pressed: true })).toBeInViewport()
      await expect(
        page.getByRole('button', { name: '€100 and up', pressed: true }),
      ).toBeInViewport()
      await expect(page.getByRole('button', { name: HEADPHONES_NAME, exact: true })).toBeVisible()
      await expectNoAccessibilityViolations(page)

      await page.getByRole('button', { name: 'Clear all' }).click()
      await expect(page).toHaveURL('/en/browse?sort=newest')
    })

    test(`every category header stays readable at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      api.respond(CATEGORIES_ROUTE, { status: HTTP_OK, body: ROOT_CATEGORIES_RESPONSE })
      api.respond(CATALOG_ROUTE, { status: HTTP_OK, body: FULL_GRID_RESPONSE })
      await page.goto('/browse')

      for (const categoryName of ROOT_CATEGORY_NAMES) {
        await page.getByRole('button', { name: categoryName, exact: true }).click()
        await expect(page.getByRole('heading', { level: 1, name: categoryName })).toBeVisible()
        await expectNoAccessibilityViolations(page)
      }
    })

    test(`a gift already in a list shows it on its button and in the picker at ${size}`, async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await signIn(context, baseURL)
      await page.setViewportSize(viewport)
      api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
      api.respond(WEDDING_ITEMS_ROUTE, { status: HTTP_OK, body: HEADPHONES_IN_WEDDING })
      await page.goto('/browse')

      await page
        .getByRole('button', {
          name: `${HEADPHONES_NAME} is already in your lists. Add it to another list`,
        })
        .click()
      const dialog = page.getByRole('dialog')
      const weddingList = dialog.getByRole('radio', { name: new RegExp(WEDDING_TITLE) })
      await expect(weddingList).not.toBeChecked()
      await expect(weddingList).toContainText('already in it')
      await expect(dialog.getByRole('radio', { name: new RegExp(PARTY_TITLE) })).toBeChecked()
      expect(api.handledRequests.filter((route) => route === LISTS_ROUTE)).toHaveLength(1)
      expect(api.handledRequests.filter((route) => route === WEDDING_ITEMS_ROUTE)).toHaveLength(1)
      await expectNoAccessibilityViolations(page)
    })

    test(`a search with no result asks what the visitor was looking for at ${size}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.goto('/browse?q=purple%20yak')

      await expect(page.getByRole('heading', { name: '“purple yak”' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Sorry, we found nothing' })).toBeVisible()
      await expect(
        page.getByRole('link', { name: "Can't find it? Tell us what you were looking for" }),
      ).toHaveAttribute('href', '/feedback?type=idea&query=purple+yak')
      await expectNoAccessibilityViolations(page)

      await page.getByRole('button', { name: 'Clear all' }).click()
      await expect(page).toHaveURL('/en/browse')
      await expect(page.getByRole('button', { name: HEADPHONES_NAME, exact: true })).toBeVisible()
    })

    test(`a signed-in user adds a gift to the last used list at ${size}`, async ({
      page,
      context,
      baseURL,
      api,
    }) => {
      await signIn(context, baseURL)
      await context.addInitScript(
        ({ userId, listId }) => {
          localStorage.setItem(`keimelion_last_used_list:${userId}`, listId)
        },
        { userId: CURRENT_USER_ID, listId: PARTY_LIST_ID },
      )
      await page.setViewportSize(viewport)
      api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
      api.respond(`POST /v1/lists/${PARTY_LIST_ID}/items`, {
        status: HTTP_CREATED,
        body: addedTo(PARTY_LIST_ID),
      })
      await page.goto('/browse')

      await addButton(page).click()
      const dialog = page.getByRole('dialog')
      await expect(dialog.getByRole('radio', { name: new RegExp(PARTY_TITLE) })).toBeChecked()
      await expectNoAccessibilityViolations(page)
    })
  })
}

test('a signed-in home goes straight to the list cards', async ({
  page,
  context,
  baseURL,
  api,
}) => {
  await signIn(context, baseURL)
  await context.addInitScript(
    ({ userId, listId }) => {
      localStorage.setItem(`keimelion_last_used_list:${userId}`, listId)
    },
    { userId: CURRENT_USER_ID, listId: WEDDING_LIST_ID },
  )
  api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
  await page.goto('/')

  await expect(page.getByText('hi Léa!')).toBeVisible()
  await expect(page.getByRole('link', { name: PARTY_TITLE })).toBeVisible()
  await expect(page.getByText('Pick up where you left off')).toHaveCount(0)
  await expectNoAccessibilityViolations(page)
})

test('a gift added from Browse is marked at once, only its list being loaded again', async ({
  page,
  context,
  baseURL,
  api,
}) => {
  await signIn(context, baseURL)
  api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
  api.respond(ADD_ITEM_ROUTE, { status: HTTP_CREATED, body: addedTo(WEDDING_LIST_ID) })
  await page.goto('/browse')
  await addButton(page).click()
  const addToWedding = page.getByRole('button', { name: `Add to ${WEDDING_TITLE}` })
  await expect(addToWedding).toBeVisible()
  api.handledRequests.length = 0
  api.respond(WEDDING_ITEMS_ROUTE, { status: HTTP_OK, body: HEADPHONES_IN_WEDDING })
  await addToWedding.click()

  await expect(
    page.getByRole('button', { name: `${HEADPHONES_NAME} is already in your lists` }),
  ).toBeVisible()
  expect(
    api.handledRequests.filter(
      (route) => route === LISTS_ROUTE || route === CATALOG_ROUTE || route.endsWith('/items'),
    ),
  ).toEqual([ADD_ITEM_ROUTE, WEDDING_ITEMS_ROUTE])
})

test('a visitor loads no list', async ({ page, api }) => {
  await page.goto('/browse')

  await expect(addButton(page)).toBeVisible()
  expect(api.handledRequests.filter((route) => route.startsWith(LISTS_ROUTE))).toEqual([])
})

test('a visitor browses without being sent to the login page', async ({ page, api }) => {
  await page.goto('/en/browse')
  await expect(page.getByText(HEADPHONES_NAME).first()).toBeVisible()
  await page.waitForLoadState('networkidle')

  await expect(page).toHaveURL('/en/browse')
  expect(api.handledRequests).not.toContain(CURRENT_USER_ROUTE)
})

test('a visitor tapping Add meets the sign-up gate that returns to the add', async ({ page }) => {
  await page.goto('/browse')

  await addButton(page).click()
  const returnPath = encodeURIComponent(`/en/browse?add=${HEADPHONES_ITEM_ID}`)
  await expect(page.getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
    'href',
    `/auth/signup?next=${returnPath}`,
  )
})

test('after sign-up the picker reopens and the add ends with a notification', async ({
  page,
  context,
  baseURL,
  api,
}) => {
  await signIn(context, baseURL)
  api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
  api.respond(`GET /v1/items/${HEADPHONES_ITEM_ID}`, {
    status: HTTP_OK,
    body: { item: HEADPHONES_ITEM },
  })
  api.respond(ADD_ITEM_ROUTE, { status: HTTP_CREATED, body: addedTo(WEDDING_LIST_ID) })
  await page.goto(`/browse?add=${HEADPHONES_ITEM_ID}`)

  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('radio', { name: new RegExp(WEDDING_TITLE) })).toBeChecked()
  await expect(page).toHaveURL('/en/browse')
  await dialog.getByRole('button', { name: `Add to ${WEDDING_TITLE}` }).click()
  await expect(page.getByText(`Added to ${WEDDING_TITLE}`)).toBeVisible()
})

test('a user without a list creates one inline, then the gift is added', async ({
  page,
  context,
  baseURL,
  api,
}) => {
  await signIn(context, baseURL)
  api.respond('POST /v1/lists', { status: HTTP_CREATED, body: { list: WEDDING_LIST } })
  api.respond(ADD_ITEM_ROUTE, { status: HTTP_CREATED, body: addedTo(WEDDING_LIST_ID) })
  await page.goto('/browse')

  await addButton(page).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Create a list first' })).toBeVisible()
  await dialog.getByRole('textbox', { name: /Name/ }).fill(WEDDING_TITLE)
  await dialog.getByRole('button', { name: 'Create & add' }).click()
  await expect(page.getByText(`Added to ${WEDDING_TITLE}`)).toBeVisible()
})

test('an empty category keeps the shelf as the way back to everything', async ({ page }) => {
  await page.goto(`/browse?category=${OUTDOORS_CATEGORY.slug}`)

  await expect(page.getByRole('heading', { name: 'Sorry, we found nothing' })).toBeVisible()
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await expect(page).toHaveURL('/en/browse')
  await expect(page.getByRole('button', { name: 'All', exact: true, pressed: true })).toBeVisible()
})

test('scrolling the gifts on a phone keeps the budget at hand', async ({ page, api }) => {
  await page.setViewportSize(VIEWPORT_BY_THEME.light)
  api.respond(CATALOG_ROUTE, { status: HTTP_OK, body: FULL_GRID_RESPONSE })
  await page.goto('/browse')
  await expect(page.getByRole('button', { name: 'Travel gift', exact: true })).toBeVisible()

  await page.mouse.wheel(0, 1500)
  const budgets = page.getByRole('group', { name: 'Budget' })
  await expect(budgets).toHaveCount(2)
  await budgets.last().getByRole('button', { name: 'under €20' }).click()
  await expect(page).toHaveURL('/en/browse?budget=under-20')
})

test('nothing moves by itself with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/browse')
  await expect(page.getByRole('button', { name: HEADPHONES_NAME, exact: true })).toBeVisible()

  await expect
    .poll(() =>
      page.evaluate(
        () => document.getAnimations().filter(({ playState }) => playState === 'running').length,
      ),
    )
    .toBe(0)
})

test('a failed catalog shows the error state, then Try again loads the gifts', async ({
  page,
  api,
  consoleErrors,
}) => {
  api.respond(CATALOG_ROUTE, { status: HTTP_SERVER_ERROR, body: SERVER_ERROR_BODY })
  await page.goto('/browse')

  await expect(page.getByRole('heading', { name: "The shelves didn't load" })).toBeVisible()
  await expectNoAccessibilityViolations(page)
  api.respond(CATALOG_ROUTE, { status: HTTP_OK, body: CATALOG_RESPONSE })
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('button', { name: HEADPHONES_NAME, exact: true })).toBeVisible()
  expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
  consoleErrors.length = 0
})
