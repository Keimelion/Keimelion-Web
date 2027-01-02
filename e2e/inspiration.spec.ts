import type { Page } from '@playwright/test'
import type {
  ListsAddItemResponseInput,
  ListsDuplicateResponseInput,
  ListsGetItemsResponseInput,
} from '@keimelion/sdk/schemas'
import {
  OWNER_LIST,
  OWNER_LIST_ID,
  OWNER_LIST_ITEMS_RESPONSE,
  OWNER_LIST_ITEMS_ROUTE,
  OWNER_LIST_ROUTE,
  OWNER_LISTS_RESPONSE,
} from './support/a11y-fixtures'
import { LISTS_ROUTE } from './support/api-fixtures'
import {
  FRENCH_BIRTH_LIST_COUNT,
  FRENCH_GIFT_COUNT,
  FRENCH_LIST_NOTE,
  FRENCH_LIST_SLUG,
  FRENCH_LIST_TITLE,
  INSPIRATION_LIST_RESPONSE,
  INSPIRATION_SLUG,
  INSPIRATION_TITLE,
  STROLLER_CUSTOM_URL,
  STROLLER_ID,
  STROLLER_NAME,
} from './support/public-list-fixtures'
import {
  COLOR_SCHEMES,
  DESKTOP_VIEWPORT,
  MOBILE_VIEWPORT,
  VIEWPORT_BY_THEME,
} from './support/displays'
import { expectWholeCardOpens } from './support/card-checks'
import { signInWithStoredSession } from './support/sign-in'
import {
  expectHeaderContrast,
  expectNoOverflow,
  forEachWidth,
  GRADIENT_ID_BY_OCCASION,
  TOP_BAR_LINK_SELECTOR,
} from './support/landscape-checks'
import { recordFrames } from './support/height-recorder'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const HTTP_OK = 200
const HTTP_CREATED = 201
const FIXTURE_TIMESTAMP = '2026-11-01T00:00:00.000Z'
const INSPIRATION_PATH = `/en/inspiration/${INSPIRATION_SLUG}`
const FRENCH_LIST_PATH = `/fr/inspiration/${FRENCH_LIST_SLUG}`
const TABLET_VIEWPORT = { width: 820, height: 1180 }
const HTTP_PERMANENT_REDIRECT = 308
const HTTP_NOT_FOUND = 404
const LISTING_DISPLAYS = [
  { colorScheme: 'light', viewport: MOBILE_VIEWPORT },
  { colorScheme: 'light', viewport: TABLET_VIEWPORT },
  { colorScheme: 'dark', viewport: DESKTOP_VIEWPORT },
] as const
const LISTINGS = [
  '/fr/inspiration',
  '/fr/inspiration/occasion/birth',
  '/fr/inspiration/occasion/wedding',
]
const HEADER_WIDTHS = [360, 390, 768, 1024, 1301, 1440, 1920]
const RECAP_SCROLL_PX = 500
const HEADER_TEXTS = {
  large: 'main header h1',
  small: `main header p, main header li + li a, ${TOP_BAR_LINK_SELECTOR}`,
}
const LEGACY_PATH = `/l/${INSPIRATION_SLUG}`
const ADD_ITEM_ROUTE = `POST /v1/lists/${OWNER_LIST_ID}/items`
const INSPIRATION_LIST_ID = INSPIRATION_LIST_RESPONSE.list.id
const DUPLICATE_ROUTE = `POST /v1/lists/${INSPIRATION_LIST_ID}/duplicate`
const USE_AS_START = 'Start my list with these ideas'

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

const STROLLER_IN_MY_LIST: ListsGetItemsResponseInput = {
  items: OWNER_LIST_ITEMS_RESPONSE.items.slice(0, 1).map((listItem) => ({
    ...listItem,
    itemId: STROLLER_ID,
  })),
}

function useAsStart(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('button', { name: USE_AS_START }).locator('visible=true')
}

function addStroller(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('button', { name: `Add ${STROLLER_NAME}` })
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`inspiration list in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`

    test(`a visitor sees the list with Add, without Reserve, at ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto(INSPIRATION_PATH)

      await expect(page.getByRole('heading', { level: 1, name: INSPIRATION_TITLE })).toBeVisible()
      await expect(
        page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link'),
      ).toHaveText(['Inspiration', 'Birth'])
      await expect(page.getByRole('button', { name: /^Choose/ })).toHaveCount(0)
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
      await expectNoAccessibilityViolations(page)
    })

    test(`a visitor who wants to start from the list gets the sign-up gate at ${size}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.goto(INSPIRATION_PATH)

      await useAsStart(page).click()
      const dialog = page.getByRole('dialog')
      await expect(
        dialog.getByText('Create your free account to start your list from this one'),
      ).toBeVisible()
      const returnPath = encodeURIComponent(`${INSPIRATION_PATH}?start=${INSPIRATION_LIST_ID}`)
      await expect(dialog.getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
        'href',
        `/auth/signup?next=${returnPath}`,
      )
      await expectNoAccessibilityViolations(page)
    })
  })
}

test('an inspiration list is rendered on the server', async ({ request }) => {
  const response = await request.get(INSPIRATION_PATH)
  const html = await response.text()

  expect(html).toContain(INSPIRATION_TITLE)
  expect(html).toContain(STROLLER_NAME)
  expect(html).toContain(USE_AS_START)
})

test('a signed-in user adds a copy of a gift to one of their lists', async ({
  page,
  baseURL,
  api,
}) => {
  await signInWithStoredSession(page.context(), baseURL)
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

for (const colorScheme of COLOR_SCHEMES) {
  const viewport = VIEWPORT_BY_THEME[colorScheme]
  test(`a gift already in one of my lists is marked, ${colorScheme} at ${String(viewport.width)} px`, async ({
    page,
    baseURL,
    api,
  }) => {
    await page.emulateMedia({ colorScheme })
    await page.setViewportSize(viewport)
    await signInWithStoredSession(page.context(), baseURL)
    api.respond(LISTS_ROUTE, { status: HTTP_OK, body: OWNER_LISTS_RESPONSE })
    api.respond(OWNER_LIST_ITEMS_ROUTE, { status: HTTP_OK, body: STROLLER_IN_MY_LIST })
    await page.goto(INSPIRATION_PATH)

    const marked = page.getByRole('listitem').filter({ hasText: 'In my list' })
    await expect(marked).toHaveCount(1)
    await expect(marked).toContainText(STROLLER_NAME)
    await expectNoAccessibilityViolations(page)

    await addStroller(page).click()
    await expect(
      page.getByRole('dialog').getByRole('radio', { name: new RegExp(OWNER_LIST.title) }),
    ).toContainText('already in it')
  })
}

test('after signing up the add sheet reopens on the gift', async ({ page, baseURL, api }) => {
  await signInWithStoredSession(page.context(), baseURL)
  api.respond(LISTS_ROUTE, { status: HTTP_OK, body: OWNER_LISTS_RESPONSE })
  await page.goto(`${INSPIRATION_PATH}?add=${STROLLER_ID}`)

  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText(STROLLER_NAME)).toBeVisible()
  await expect(page).toHaveURL(INSPIRATION_PATH)
})

test('a signed-in user starts a list from the list and lands in its copy', async ({
  page,
  baseURL,
  api,
}) => {
  await signInWithStoredSession(page.context(), baseURL)
  api.respond(DUPLICATE_ROUTE, {
    status: HTTP_CREATED,
    body: { list: OWNER_LIST } satisfies ListsDuplicateResponseInput,
  })
  api.respond(OWNER_LIST_ROUTE, { status: HTTP_OK, body: { list: OWNER_LIST } })
  api.respond(OWNER_LIST_ITEMS_ROUTE, { status: HTTP_OK, body: OWNER_LIST_ITEMS_RESPONSE })
  await page.goto(INSPIRATION_PATH)

  const duplicated = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().endsWith('/duplicate'),
  )
  await useAsStart(page).click()
  const dialog = page.getByRole('dialog', { name: 'Start your list from this one?' })
  await dialog.getByRole('textbox', { name: /Name/ }).fill('Our first year')
  await dialog.getByRole('button', { name: 'Create my list' }).click()

  expect((await duplicated).postDataJSON()).toEqual({ title: 'Our first year' })
  await expect(page).toHaveURL(`/lists/${OWNER_LIST_ID}`)
  await expect(page.getByRole('heading', { level: 1, name: OWNER_LIST.title })).toBeVisible()
})

test('after signing up the start sheet reopens on the list', async ({ page, baseURL }) => {
  await signInWithStoredSession(page.context(), baseURL)
  await page.goto(`${INSPIRATION_PATH}?start=${INSPIRATION_LIST_ID}`)

  const dialog = page.getByRole('dialog', { name: 'Start your list from this one?' })
  await expect(dialog.getByRole('button', { name: 'Create my list' })).toBeVisible()
  await expect(page).toHaveURL(INSPIRATION_PATH)
})

test('the old shared link of an inspiration list opens its page', async ({ page }) => {
  await page.goto(`${LEGACY_PATH}?add=${STROLLER_ID}`)

  const returnPath = encodeURIComponent(`${INSPIRATION_PATH}?add=${STROLLER_ID}`)
  await expect(
    page.getByRole('dialog').getByRole('link', { name: 'Sign up with email' }),
  ).toHaveAttribute('href', `/auth/signup?next=${returnPath}`)
  await expect(page).toHaveURL(INSPIRATION_PATH)
})

for (const { colorScheme, viewport } of LISTING_DISPLAYS) {
  test(`the inspiration pages are accessible and never wider than the screen, ${colorScheme} at ${String(viewport.width)} px`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await page.setViewportSize(viewport)
    for (const path of [...LISTINGS, FRENCH_LIST_PATH]) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expectNoAccessibilityViolations(page)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width)
    }
  })
}

test('the index leads to the newest list, all the others, the occasions and a blank page', async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  await page.goto('/fr/inspiration')

  await expect(page.getByRole('link', { name: "Partez d'une page blanche" })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Voir la liste' })).toHaveAttribute(
    'href',
    FRENCH_LIST_PATH,
  )
  const otherLists = page.getByRole('region', { name: 'Les autres listes' })
  await expect(otherLists.getByRole('listitem').locator('visible=true')).toHaveCount(9)
  await otherLists.getByRole('button', { name: 'Voir les 2 autres listes' }).click()
  await expect(otherLists.getByRole('listitem')).toHaveCount(FRENCH_BIRTH_LIST_COUNT)
  await expect(page.getByRole('link', { name: INSPIRATION_TITLE })).toHaveCount(0)

  const pills = page.getByRole('navigation', { name: 'Occasions' })
  await pills.getByRole('link', { name: 'Birth', exact: true }).click()
  await expect(page).toHaveURL('/fr/inspiration/occasion/birth')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Idées de liste de naissance' }),
  ).toBeVisible()
  await expect(page.getByRole('navigation', { name: "Fil d'Ariane" })).toHaveCount(0)
  await pills.getByRole('link', { name: 'Toutes les occasions' }).click()
  await expect(page).toHaveURL('/fr/inspiration')
})

for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
  test(`the whole featured card opens the list at ${String(viewport.width)} px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/fr/inspiration')

    const card = page.getByRole('article').first()
    await card.click({ position: { x: 20, y: 20 } })

    await expect(page).toHaveURL(FRENCH_LIST_PATH)
  })

  test(`a visitor reaches Inspiration from the header at ${String(viewport.width)} px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    for (const path of ['/en', INSPIRATION_PATH]) {
      await page.goto(path)
      await page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'Inspiration' })
        .click()
      await expect(page).toHaveURL('/en/inspiration')
    }
  })
}

test('an occasion page shows nine lists, then the others on demand', async ({ page }) => {
  await page.goto('/fr/inspiration/occasion/birth')

  const cards = page.getByRole('link', { name: /Une liste toute douce/ }).locator('visible=true')
  await expect(cards).toHaveCount(9)
  await page.getByRole('button', { name: 'Voir les 2 autres listes' }).click()
  await expect(cards).toHaveCount(FRENCH_BIRTH_LIST_COUNT)
})

test('an occasion without lists invites to create one and shows the other lists', async ({
  page,
}) => {
  await page.goto('/fr/inspiration/occasion/wedding')

  await expect(page.getByRole('heading', { name: 'Pas encore de liste de mariage' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Voir toutes les occasions' })).toHaveAttribute(
    'href',
    '/fr/inspiration',
  )
  await expect(page.getByRole('link', { name: FRENCH_LIST_TITLE })).toBeVisible()
})

test('the intro of an occasion is folded on mobile only', async ({ page }) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  await page.goto('/fr/inspiration/occasion/birth')
  await page.getByRole('button', { name: 'Lire la suite' }).click()
  await expect(page.getByRole('button', { name: 'Réduire' })).toBeVisible()

  await page.setViewportSize(DESKTOP_VIEWPORT)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Lire la suite' })).toBeHidden()
})

for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
  test(`the description opens on its first paragraph at ${String(viewport.width)} px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto(FRENCH_LIST_PATH)
    const ending = page.getByText(/^Prenez la liste telle quelle/)

    await expect(page.getByText(/^Pendre la crémaillère/)).toBeVisible()
    await expect(ending).toBeHidden()
    await page.getByRole('button', { name: 'Lire la suite' }).click()
    await expect(ending).toBeVisible()

    await page.getByRole('button', { name: 'Réduire' }).click()
    await expect(ending).toBeHidden()

    await page.goto(INSPIRATION_PATH)
    await expect(page.getByRole('button', { name: 'Read more' })).toHaveCount(0)
  })

  test(`the start button stays at hand among the gifts at ${String(viewport.width)} px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto(FRENCH_LIST_PATH)

    await page.getByRole('link', { name: 'Livre de cuisine de saison' }).scrollIntoViewIfNeeded()

    await expect(
      page
        .getByRole('button', { name: 'Démarrer ma liste avec ces idées' })
        .locator('visible=true'),
    ).toBeInViewport({ ratio: 1 })
    await expectNoAccessibilityViolations(page)
  })
}

for (const colorScheme of COLOR_SCHEMES) {
  test(`the landscape leaves the header of a list readable, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.goto(FRENCH_LIST_PATH)
    await expect(
      page.locator(`#${GRADIENT_ID_BY_OCCASION[colorScheme]['First apartment']}`),
    ).toBeAttached()
    await forEachWidth(page, HEADER_WIDTHS, async (width) => {
      await expectNoOverflow(page, width)
      await expectHeaderContrast(page, HEADER_TEXTS, width)
    })
  })
}

test('the creator, their note and the category filter are on the list page', async ({ page }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  await page.goto(FRENCH_LIST_PATH)

  const aside = page.getByRole('complementary', { name: 'À propos de la liste' })
  await expect(aside.getByText(FRENCH_LIST_NOTE)).toBeVisible()
  await expect(aside).toContainText(`${String(FRENCH_GIFT_COUNT)} cadeaux, mise à jour le`)
  const list = page.getByRole('list', { name: 'Cadeaux' })
  const frames = await recordFrames(page, list, () =>
    page.getByRole('button', { name: 'Table, 5' }).click(),
  )
  const heights = frames.map(({ height }) => height)
  expect(new Set(heights).size).toBeGreaterThan(2)
  expect(heights).toEqual(heights.toSorted((first, second) => second - first))
  await expect(page.getByRole('button', { name: /^Ajouter / })).toHaveCount(5)
})

test('the invitation to create a list closes the page, signed in or not', async ({
  page,
  baseURL,
}) => {
  const banner = page.getByRole('region', { name: 'How about making your own?' })
  const create = banner.getByRole('link')
  await page.goto(INSPIRATION_PATH)
  await expect(create).toHaveAttribute('href', /^\/auth\//)

  await signInWithStoredSession(page.context(), baseURL)
  await page.reload()
  await expect(create).toHaveAttribute('href', /^\/lists\/new/)
})

test('the whole gift card opens the shop', async ({ page }) => {
  await page.goto(FRENCH_LIST_PATH)
  const card = page.getByRole('list', { name: 'Cadeaux' }).getByRole('listitem').first()
  const shop = card.getByRole('link')

  for (const viewport of [DESKTOP_VIEWPORT, MOBILE_VIEWPORT]) {
    await page.setViewportSize(viewport)
    await expectWholeCardOpens(card, (await shop.getAttribute('href')) ?? '')
  }
  await card.getByRole('button', { name: /^Ajouter / }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('a shared link shows the picture of the list and the start of its description', async ({
  page,
}) => {
  await page.goto(FRENCH_LIST_PATH)
  const readMeta = (selector: string): Promise<string | null> =>
    page.locator(selector).getAttribute('content')

  const imageUrl = new URL((await readMeta('meta[property="og:image"]')) ?? '')
  expect(imageUrl.pathname).toContain(`${FRENCH_LIST_PATH}/opengraph-image`)
  const image = await page.request.get(imageUrl.pathname)
  expect(image.status()).toBe(HTTP_OK)
  expect(image.headers()['content-type']).toBe('image/png')
  expect(await readMeta('meta[name="twitter:card"]')).toBe('summary_large_image')
  const description = (await readMeta('meta[name="description"]')) ?? ''
  expect(description).toMatch(/^Pendre la crémaillère/)
  expect(description).not.toContain('\n')
})

test('the card recalls the title only while the header is out of view', async ({ page }) => {
  await page.setViewportSize({ width: DESKTOP_VIEWPORT.width, height: 600 })
  await page.goto(INSPIRATION_PATH)
  const recap = page.getByTestId('public-list-recap')
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
  await expect(recap).toBeHidden()

  await page.mouse.wheel(0, RECAP_SCROLL_PX)

  await expect(recap.getByText(INSPIRATION_TITLE)).toBeInViewport()
  await expectNoAccessibilityViolations(page)

  await page.mouse.wheel(0, -RECAP_SCROLL_PX)

  await expect(recap).toBeHidden()
})

test('a signed-in user finds Inspiration in the navigation and at the start of the breadcrumb', async ({
  page,
  baseURL,
}) => {
  await signInWithStoredSession(page.context(), baseURL)
  await page.setViewportSize(DESKTOP_VIEWPORT)
  for (const path of [INSPIRATION_PATH, '/en/inspiration', '/en/inspiration/occasion/birth']) {
    await page.goto(path)
    await expect(
      page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'Inspiration' }),
    ).toHaveAttribute('aria-current', 'page')
  }
  await page.goto(INSPIRATION_PATH)
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link')).toHaveText([
    'Inspiration',
    'Birth',
  ])
})

test('a list in the other language redirects for good, query string kept', async ({ request }) => {
  const response = await request.get(`/en/inspiration/${FRENCH_LIST_SLUG}?add=1&utm_source=mail`, {
    maxRedirects: 0,
  })

  expect(response.status()).toBe(HTTP_PERMANENT_REDIRECT)
  expect(response.headers().location).toContain(`${FRENCH_LIST_PATH}?add=1&utm_source=mail`)
})

test('an unknown list or occasion is a 404', async ({ request }) => {
  for (const path of ['/fr/inspiration/unknown', '/fr/inspiration/occasion/unknown']) {
    expect((await request.get(path)).status()).toBe(HTTP_NOT_FOUND)
  }
})

test('list cards are not prefetched, each one would cost the visitor an API call', async ({
  page,
}) => {
  const prefetchedPaths: string[] = []
  page.on('request', (request) => {
    const { pathname } = new URL(request.url())
    if (request.headers()['next-router-prefetch'] !== undefined) prefetchedPaths.push(pathname)
  })
  await page.goto('/fr/inspiration')
  await page.waitForLoadState('networkidle')

  expect(prefetchedPaths).toContain('/fr/inspiration/occasion/birth')
  expect(prefetchedPaths).not.toContain(FRENCH_LIST_PATH)
})
