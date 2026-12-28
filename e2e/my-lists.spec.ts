import type { BrowserContext, Page } from '@playwright/test'
import type {
  ApiErrorBodyInput,
  ListsGetItemsResponseInput,
  ListsListResponseInput,
  UsersListViewedListsResponseInput,
} from '@keimelion/sdk/schemas'
import { OWNER_LIST_ITEMS_RESPONSE } from './support/a11y-fixtures'
import {
  calendarDateIn,
  CURRENT_USER_ID,
  CURRENT_USER_RESPONSE,
  LISTS_ROUTE,
  OCCASION_TYPES_RESPONSE,
  VIEWED_LISTS_ROUTE,
} from './support/api-fixtures'
import { WEDDING_LIST_RESPONSE } from './support/public-list-fixtures'
import { COLOR_SCHEMES, DESKTOP_VIEWPORT, VIEWPORT_BY_THEME } from './support/displays'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

type ListFixture = ListsListResponseInput['items'][number]

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_NO_CONTENT = 204
const CREATE_LIST_ROUTE = 'POST /v1/lists'
const VIEWED_LISTS_PATH = '/v1/users/me/viewed-lists'
const HTTP_SERVER_ERROR = 500
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const WEDDING_IN_DAYS = 200
const BIRTH_IN_DAYS = 120
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const WEDDING_LIST_ID = 'c3c3c3c3-c3c3-4c3c-8c3c-c3c3c3c3c3c3'
const BIRTH_LIST_ID = 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4'
const THIRD_LIST_ID = 'e5e5e5e5-e5e5-4e5e-8e5e-e5e5e5e5e5e5'
const SAM_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'
const WEDDING_TITLE = "Léa & Axel's wedding"
const BIRTH_TITLE = 'Baby Nour'

function occasionTypeId(slug: string): string {
  return OCCASION_TYPES_RESPONSE.find((occasionType) => occasionType.slug === slug)?.id ?? ''
}

function member(id: string, username: string): NonNullable<ListFixture['owner']> {
  return { id, email: `${username.toLowerCase()}@example.com`, username, avatar: null }
}

function expectOnlyFailedResourceErrors(consoleErrors: string[]): void {
  expect(consoleErrors.every((message) => message.startsWith(FAILED_RESOURCE_ERROR))).toBe(true)
  consoleErrors.length = 0
}

const WEDDING_LIST: ListFixture = {
  id: WEDDING_LIST_ID,
  title: WEDDING_TITLE,
  slug: 'lea-axel-wedding',
  description: null,
  visibility: 'private',
  occasionTypeId: occasionTypeId('wedding'),
  eventDate: calendarDateIn(WEDDING_IN_DAYS),
  coverImage: null,
  owner: member(CURRENT_USER_ID, 'Léa'),
  collaborators: [],
  tags: [],
  personalNote: null,
  isInspiration: false,
  language: null,
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP,
  itemCount: 0,
}

const BIRTH_LIST: ListFixture = {
  ...WEDDING_LIST,
  id: BIRTH_LIST_ID,
  title: BIRTH_TITLE,
  slug: 'baby-nour',
  occasionTypeId: occasionTypeId('birth'),
  eventDate: calendarDateIn(BIRTH_IN_DAYS),
  owner: member(SAM_ID, 'Sam'),
  collaborators: [
    {
      inviteId: null,
      user: member(CURRENT_USER_ID, 'Léa'),
      invitedEmail: null,
      status: 'accepted',
      role: 'editor',
      expiresAt: null,
    },
  ],
}

const TWO_LISTS_RESPONSE: ListsListResponseInput = {
  items: [WEDDING_LIST, BIRTH_LIST],
  pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
}

const FRIEND_LIST_TITLE = 'Our big day'
const FRIEND_LISTS_RESPONSE: UsersListViewedListsResponseInput = {
  items: [{ ...WEDDING_LIST_RESPONSE.list, title: FRIEND_LIST_TITLE }],
  pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
}

const NO_FRIEND_LISTS_RESPONSE: UsersListViewedListsResponseInput = {
  items: [],
  pagination: { page: 1, limit: 12, total: 0, totalPages: 0 },
}

const SERVER_ERROR_BODY: ApiErrorBodyInput = {
  message: 'Internal error',
  code: 'INTERNAL_ERROR',
  metadata: {},
}

async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
  await context.addInitScript((user) => {
    localStorage.setItem('keimelion_access_token', 'e2e-access')
    localStorage.setItem('keimelion_refresh_token', 'e2e-refresh')
    localStorage.setItem('keimelion_user', JSON.stringify(user))
  }, CURRENT_USER_RESPONSE.user)
}

function section(page: Page, name: string): ReturnType<Page['getByRole']> {
  return page.getByRole('region', { name })
}

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`

    test(`a friend's list is kept, then removed at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
      api.respond(VIEWED_LISTS_ROUTE, { status: HTTP_OK, body: FRIEND_LISTS_RESPONSE })
      await page.goto('/lists')

      const friends = section(page, "My friends' lists")
      await expect(friends.getByRole('link', { name: FRIEND_LIST_TITLE })).toHaveAttribute(
        'href',
        `/l/${WEDDING_LIST_RESPONSE.list.slug}`,
      )
      await expect(friends.getByText('4 gifts')).toBeVisible()
      await expectNoAccessibilityViolations(page)

      api.respond(`DELETE ${VIEWED_LISTS_PATH}/${WEDDING_LIST_RESPONSE.list.slug}`, {
        status: HTTP_NO_CONTENT,
        body: null,
      })
      api.respond(VIEWED_LISTS_ROUTE, { status: HTTP_OK, body: NO_FRIEND_LISTS_RESPONSE })
      await friends
        .getByRole('button', { name: `Remove ${FRIEND_LIST_TITLE} from my friends' lists` })
        .click()
      await expect(friends.getByRole('heading', { name: "No friend's list yet" })).toBeVisible()
    })

    test(`the lists I own and co-edit share one group at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
      api.respond(`GET /v1/lists/${WEDDING_LIST_ID}/items`, {
        status: HTTP_OK,
        body: OWNER_LIST_ITEMS_RESPONSE,
      })
      await page.goto('/lists')

      const myLists = section(page, 'My lists')
      const weddingCard = myLists.getByRole('listitem').filter({ hasText: WEDDING_TITLE })
      const birthCard = myLists.getByRole('listitem').filter({ hasText: BIRTH_TITLE })
      await expect(weddingCard.getByRole('link', { name: WEDDING_TITLE })).toBeVisible()
      await expect(birthCard.getByRole('link', { name: BIRTH_TITLE })).toBeVisible()
      await expect(weddingCard.getByText(/^in \d+ days$/)).toBeVisible()
      await expect(birthCard.getByText(/^due in \w+$/)).toBeVisible()
      await expect(weddingCard.getByText('4 gifts')).toBeVisible()
      await expect(weddingCard).not.toContainText(/given|reserved/i)
      await expect(birthCard.getByText('0 gifts')).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test(`a first visit creates a list from an occasion at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      api.respond(CREATE_LIST_ROUTE, {
        status: HTTP_CREATED,
        body: { list: { ...WEDDING_LIST, title: 'Our wedding', eventDate: null } },
      })
      await page.goto('/lists')

      const card = section(page, 'What are we celebrating?')
      await expect(page.getByText('welcome, Léa!')).toBeVisible()
      await expect(page.getByText(/^Your friends' and family's lists/)).toBeVisible()
      await expect(
        card.getByRole('link', { name: 'Start from a ready-made list' }),
      ).toHaveAttribute('href', '/en/inspiration')
      await expectNoAccessibilityViolations(page)

      await card.getByRole('button', { name: 'Wedding' }).click()
      await expect(card.getByLabel('The name of your list')).toHaveValue('Our wedding')
      await expect(card.getByRole('button', { name: 'Create my list' })).toBeInViewport()
      await expectNoAccessibilityViolations(page)

      await card.getByRole('button', { name: 'Create my list' }).click()
      const ready = section(page, 'Your list is ready')
      await expect(ready.getByText('Ready for a first gift')).toBeVisible()
      await expect(ready.getByRole('link', { name: 'Add a first gift' })).toHaveAttribute(
        'href',
        `/lists/${WEDDING_LIST_ID}`,
      )
      await expectNoAccessibilityViolations(page)
    })

    test('a failed load shows the error state, then Try again loads the lists', async ({
      page,
      api,
      consoleErrors,
    }) => {
      api.respond(LISTS_ROUTE, { status: HTTP_SERVER_ERROR, body: SERVER_ERROR_BODY })
      await page.goto('/lists')

      await expect(page.getByRole('heading', { name: 'Your lists are hiding' })).toBeVisible()
      await expectNoAccessibilityViolations(page)

      api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
      await page.getByRole('button', { name: 'Try again' }).click()
      await expect(page.getByRole('link', { name: WEDDING_TITLE })).toBeVisible()
      expectOnlyFailedResourceErrors(consoleErrors)
    })
  })
}

test('a list whose gifts cannot load keeps its card, without a count or a notification', async ({
  page,
  api,
  consoleErrors,
}) => {
  const weddingItemsRoute = `GET /v1/lists/${WEDDING_LIST_ID}/items`
  api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
  api.respond(weddingItemsRoute, { status: HTTP_SERVER_ERROR, body: SERVER_ERROR_BODY })
  await page.goto('/lists')

  await expect(section(page, 'My lists').getByText('0 gifts')).toBeVisible()
  await expect
    .poll(() => api.handledRequests.filter((route) => route === weddingItemsRoute).length)
    .toBeGreaterThan(1)
  await expect(page.getByRole('link', { name: WEDDING_TITLE })).toBeVisible()
  await expect(
    section(page, 'My lists').getByRole('listitem').filter({ hasText: WEDDING_TITLE }),
  ).not.toContainText(/gift/)
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0)
  expectOnlyFailedResourceErrors(consoleErrors)
})

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP_VIEWPORT })

  test('the cards and the New list tile share the height of their row', async ({ page, api }) => {
    api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
    await page.goto('/lists')

    const myLists = section(page, 'My lists')
    const card = myLists.getByRole('listitem').filter({ hasText: WEDDING_TITLE })
    const tile = myLists.getByRole('link', { name: 'New list Wedding, birth, birthday…' })
    await expect(card).toBeVisible()
    const [cardBox, tileBox] = await Promise.all([card.boundingBox(), tile.boundingBox()])
    expect(tileBox?.y).toBe(cardBox?.y)
    expect(tileBox?.height).toBe(cardBox?.height)
  })

  test('New list becomes a low bar over the full width when the last row is full', async ({
    page,
    api,
  }) => {
    const thirdList = { ...WEDDING_LIST, id: THIRD_LIST_ID, title: 'Kim turns 40' }
    api.respond(LISTS_ROUTE, {
      status: HTTP_OK,
      body: { ...TWO_LISTS_RESPONSE, items: [WEDDING_LIST, BIRTH_LIST, thirdList] },
    })
    await page.goto('/lists')

    const myLists = section(page, 'My lists')
    const card = myLists.getByRole('listitem').filter({ hasText: WEDDING_TITLE })
    const bar = myLists.getByRole('link', { name: 'New list Wedding, birth, birthday…' })
    await expect(card).toBeVisible()
    const [gridBox, cardBox, barBox] = await Promise.all([
      myLists.boundingBox(),
      card.boundingBox(),
      bar.boundingBox(),
    ])
    expect(barBox?.width).toBeCloseTo(gridBox?.width ?? 0, 0)
    expect(barBox?.height ?? 0).toBeLessThan((cardBox?.height ?? 0) / 2)
  })

  test('a card opens the list editor', async ({ page, api }) => {
    api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
    await page.goto('/lists')

    api.respond(`GET /v1/lists/${BIRTH_LIST_ID}`, { status: HTTP_OK, body: { list: BIRTH_LIST } })
    api.respond(`GET /v1/lists/${BIRTH_LIST_ID}/items`, {
      status: HTTP_OK,
      body: { items: [] } satisfies ListsGetItemsResponseInput,
    })
    await section(page, 'My lists')
      .getByRole('listitem')
      .filter({ hasText: BIRTH_TITLE })
      .getByText('0 gifts')
      .click({ force: true })
    await expect(page).toHaveURL(`/lists/${BIRTH_LIST_ID}`)
    await expect(page.getByRole('heading', { level: 1, name: BIRTH_TITLE })).toBeVisible()
    await expect(page.getByText('you · editor').locator('visible=true')).toBeVisible()
  })

  test('a list just created unfolds, then the marker leaves the URL', async ({ page, api }) => {
    api.respond(LISTS_ROUTE, { status: HTTP_OK, body: TWO_LISTS_RESPONSE })
    await page.goto(`/lists?created=${WEDDING_LIST_ID}`)

    await expect(page.getByRole('link', { name: WEDDING_TITLE })).toBeVisible()
    await expect(page).toHaveURL('/lists')
  })
})

test('opening a public list while signed in records the visit', async ({ page, api }) => {
  const { slug, title } = WEDDING_LIST_RESPONSE.list
  await page.goto(`/l/${slug}`)

  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  await expect.poll(() => api.handledRequests).toContain(`PUT ${VIEWED_LISTS_PATH}/${slug}`)
})
