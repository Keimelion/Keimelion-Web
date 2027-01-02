import type { Page } from '@playwright/test'
import {
  BROKEN_LIST_SLUG,
  buildOccasionListSlug,
  CASSEROLE_ID,
  EMPTY_LIST_SLUG,
  TEA_SET_RAW_SHOP_URL,
  TEA_SET_SHOP_SOURCE_ID,
  WEDDING_LIST_RESPONSE,
  WEDDING_SLUG,
  WEDDING_TITLE,
} from './support/public-list-fixtures'
import { COLOR_SCHEMES, DESKTOP_VIEWPORT, VIEWPORT_BY_THEME } from './support/displays'
import {
  expectHeaderContrast,
  expectNoOverflow,
  forEachWidth,
  GRADIENT_ID_BY_OCCASION,
  OCCASIONS,
  TOP_BAR_LINK_SELECTOR,
} from './support/landscape-checks'
import { recordFrames } from './support/height-recorder'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const HTTP_OK = 200
const HTTP_NOT_FOUND = 404
const DOCUMENT_NOT_FOUND_ERROR =
  'Failed to load resource: the server responded with a status of 404 (Not Found)'
const FAILED_RESOURCE_ERROR = 'Failed to load resource: the server responded with a status of'
const ROUTE_ERROR_LOG = 'Route segment error:'
const SERVER_RENDER_ERROR = 'Error: Minified React error #441'
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'
const DEVICE_RESERVATIONS_KEY = 'keimelion_reservations'
const RESERVATION_ID = '60000000-0000-4000-8000-000000000001'
const RESERVATION_TOKEN = 'rsv_e2e_token'
const WEDDING_PATH = `/l/${WEDDING_SLUG}`
const LANDSCAPE_WIDTHS = [360, 390, 768, 1024, 1301, 1440, 1920]
const HEADER_TEXTS = {
  large: 'main header h1',
  small: `main header p, ${TOP_BAR_LINK_SELECTOR}`,
}
const STICKY_SCROLL_PX = 700
const TWO_COLUMN_WIDTHS = [320, 360, 390, 768]

function gifts(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('list', { name: 'Gifts' })
}

function filters(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('group', { name: 'Filter the gifts' })
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`public list in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    const viewport = VIEWPORT_BY_THEME[colorScheme]
    const size = `${String(viewport.width)} px`

    test(`a guest sees the list and its gifts at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      await page.goto(WEDDING_PATH)

      await expect(page.getByRole('heading', { level: 1, name: WEDDING_TITLE })).toBeVisible()
      await expect(page.getByText("we're getting married!")).toBeVisible()
      await expect(page.getByText(/days to go/).first()).toBeVisible()
      await expect(page.getByRole('progressbar', { name: 'Gifts reserved' })).toHaveAttribute(
        'aria-valuetext',
        '1 of 4 gifts reserved',
      )
      await expect(gifts(page).getByRole('listitem')).toHaveCount(4)
      await expect(page.getByRole('button', { name: /^Reserve/ })).toHaveCount(3)
      await expect(page.getByText('Already reserved')).toBeVisible()
      await expect(page.getByRole('img', { name: '2 of 6 given' })).toBeVisible()
      await expect(page.getByText('2 of 6', { exact: true })).toBeVisible()
      expect(api.handledRequests.filter((route) => route.includes('viewed-lists'))).toEqual([])
      await expectNoAccessibilityViolations(page)
    })

    test(`the bar filters and sorts the gifts at ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(WEDDING_PATH)

      await filters(page).getByRole('button', { name: 'Available' }).click()
      await expect(gifts(page).getByRole('listitem')).toHaveCount(3)
      await expect(page.getByText('Already reserved')).toHaveCount(0)

      await filters(page).getByRole('button', { name: 'Under €50' }).click()
      await expect(gifts(page).getByRole('listitem')).toContainText(['Monstera deliciosa'])

      await filters(page).getByRole('button', { name: '€50 and up' }).click()
      await page.getByRole('combobox', { name: 'Sort' }).click()
      await page.getByRole('option', { name: 'Price: high to low' }).click()
      await expect(gifts(page).getByRole('listitem')).toContainText([
        'Brass bedside lamp',
        'Cast-iron casserole, 24 cm',
        'Stoneware tea set for six',
      ])
      await expectNoAccessibilityViolations(page)
    })

    for (const occasion of OCCASIONS) {
      test(`the ${occasion} landscape leaves the header readable at every width`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto(`/l/${buildOccasionListSlug(occasion)}`)
        await expect(
          page.locator(`#${GRADIENT_ID_BY_OCCASION[colorScheme][occasion]}`),
        ).toBeAttached()
        const texts =
          colorScheme === 'light'
            ? { ...HEADER_TEXTS, comfortable: 'main header :is(h1, p)' }
            : HEADER_TEXTS
        await forEachWidth(page, LANDSCAPE_WIDTHS, async (width) => {
          await expectNoOverflow(page, width)
          await expectHeaderContrast(page, texts, width)
        })
      })
    }

    test(`this device's reservation shows at ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.addInitScript(
        ({ key, value }) => {
          localStorage.setItem(key, value)
        },
        {
          key: DEVICE_RESERVATIONS_KEY,
          value: JSON.stringify({
            [RESERVATION_ID]: {
              listSlug: WEDDING_SLUG,
              listItemId: CASSEROLE_ID,
              token: RESERVATION_TOKEN,
            },
          }),
        },
      )
      await page.goto(WEDDING_PATH)

      await expect(page.getByText("You're giving this")).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })

    test(`an unknown or private list shows the lost parcel at ${size}`, async ({
      page,
      consoleErrors,
    }) => {
      await page.setViewportSize(viewport)
      const response = await page.goto('/l/no-such-list')

      expect(response?.status()).toBe(HTTP_NOT_FOUND)
      await expect(
        page.getByRole('heading', { level: 1, name: "This page doesn't exist" }),
      ).toBeVisible()
      await expect(page.getByRole('banner')).toHaveCount(1)
      await expect(
        page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link'),
      ).toHaveText(viewport === DESKTOP_VIEWPORT ? ['Browse', 'Inspiration'] : ['Inspiration'])
      await expectNoAccessibilityViolations(page)
      expect(consoleErrors).toEqual([DOCUMENT_NOT_FOUND_ERROR])
      consoleErrors.length = 0
    })

    test(`a list without gifts shows its empty state at ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto(`/l/${EMPTY_LIST_SLUG}`)

      await expect(page.getByRole('heading', { level: 1, name: 'Our first flat' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'No gifts yet' })).toBeVisible()
      await expect(filters(page)).toHaveCount(0)
      await expectNoAccessibilityViolations(page)
    })
  })
}

test('the countdown card stays in view while the gifts scroll', async ({ page }) => {
  await page.setViewportSize({ width: DESKTOP_VIEWPORT.width, height: 600 })
  await page.goto(WEDDING_PATH)
  const about = page.getByRole('complementary', { name: 'About this list' })
  await expect(about.getByText(/days to go/).first()).toBeVisible()

  await page.mouse.wheel(0, STICKY_SCROLL_PX)

  await expect(page.getByRole('heading', { level: 1 })).not.toBeInViewport()
  await expect(about.getByRole('progressbar')).toBeInViewport()
})

test('the card recalls the title and the date only while the header is out of view', async ({
  page,
}) => {
  await page.setViewportSize({ width: DESKTOP_VIEWPORT.width, height: 600 })
  await page.goto(WEDDING_PATH)
  const recap = page.getByTestId('public-list-recap')
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
  await expect(recap).toBeHidden()

  await page.mouse.wheel(0, STICKY_SCROLL_PX)

  await expect(recap.getByText(WEDDING_TITLE)).toBeInViewport()
  await expect(recap.getByText(/^Wedding · /)).toBeInViewport()
  await expectNoAccessibilityViolations(page)

  await page.mouse.wheel(0, -STICKY_SCROLL_PX)

  await expect(recap).toBeHidden()
})

test('below desktop the gifts sit two per row, with their shop within reach', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(WEDDING_PATH)
  const cards = gifts(page).getByRole('listitem')

  for (const width of TWO_COLUMN_WIDTHS) {
    await page.setViewportSize({ width, height: 844 })
    const offsets = await cards.evaluateAll((elements) =>
      elements.map((element) => {
        const { left, top } = element.getBoundingClientRect()
        return { left, top }
      }),
    )
    const [first, second, third] = offsets
    expect(second?.top).toBe(first?.top)
    expect(second?.left).toBeGreaterThan(first?.left ?? 0)
    expect(third?.left).toBe(first?.left)
  }
  await forEachWidth(page, TWO_COLUMN_WIDTHS, (width) => expectNoOverflow(page, width))

  await page.getByRole('link', { name: /^Shop/ }).click({ trial: true })
  await page
    .getByRole('button', { name: /^Reserve/ })
    .first()
    .click({ trial: true })
})

test('on mobile the filters stay at hand and bring back the first results', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(WEDDING_PATH)
  await expect(filters(page)).toHaveCount(1)

  await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
  const compactFilters = filters(page).last()
  await expect(filters(page)).toHaveCount(2)
  await expect(compactFilters).toBeInViewport()
  await expectNoAccessibilityViolations(page)

  await compactFilters.getByRole('button', { name: 'Available' }).click()

  await expect(filters(page)).toHaveCount(1)
  await expect(filters(page)).toBeInViewport()
  await expect(gifts(page).getByRole('listitem')).toHaveCount(3)
})

test('the gifts area follows the filters smoothly and ends on the last one', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(WEDDING_PATH)
  const list = page.locator('ul[aria-label="Gifts"]')
  const choose = (name: string): Promise<void> =>
    filters(page).getByRole('button', { name }).click()

  const shrinking = (await recordFrames(page, list, () => choose('Under €50'))).map(
    ({ height }) => height,
  )
  const tallest = Math.max(...shrinking)
  const shortest = Math.min(...shrinking)
  expect(shrinking[0]).toBe(tallest)
  expect(shrinking.at(-1)).toBe(shortest)
  expect(shrinking.some((height) => height > shortest && height < tallest)).toBe(true)
  expect(shrinking).toEqual(shrinking.toSorted((first, second) => second - first))

  await choose('Available')
  await choose('€50 and up')
  await choose('All')
  await expect(gifts(page).getByRole('listitem')).toHaveCount(4)
  await expect(list.locator('xpath=..')).toHaveAttribute('style', '')
  await expect(list.locator('> li')).toHaveCount(4)

  await page.getByRole('combobox', { name: 'Sort' }).click()
  await page.getByRole('option', { name: 'Price: high to low' }).click()
  await expect(list.locator('xpath=..')).toHaveAttribute('style', '')
})

test('choosing a filter from the compact bar scrolls up without a jump', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 })
  await page.goto(WEDDING_PATH)
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
  await expect(filters(page)).toHaveCount(2)

  const frames = await recordFrames(page, page.locator('ul[aria-label="Gifts"]'), () =>
    filters(page).last().getByRole('button', { name: 'Under €50' }).click(),
  )

  const positions = frames.map(({ scrollTop }) => scrollTop)
  const [start = 0] = positions
  const end = positions.at(-1) ?? 0
  expect(end).toBeLessThan(start)
  expect(positions.some((position) => position < start && position > end)).toBe(true)
  expect(positions).toEqual(positions.toSorted((first, second) => second - first))
  await expect(filters(page)).toHaveCount(1)
  await expect(filters(page)).toBeInViewport()
})

test('the description is the only word of the owner on the page', async ({ page }) => {
  await page.goto(WEDDING_PATH)

  const about = page.getByRole('complementary', { name: 'About this list' })
  const description = about.getByText(WEDDING_LIST_RESPONSE.list.description ?? '')
  await expect(description).toBeVisible()
  expect(await description.innerText()).toBe(WEDDING_LIST_RESPONSE.list.description)
  await expect(page.getByText('Thank you for being there with us.')).toHaveCount(0)
})

test('the page is server-rendered, noindex, with an Open Graph image', async ({ page }) => {
  const response = await page.request.get(WEDDING_PATH)
  const html = await response.text()

  expect(response.status()).toBe(HTTP_OK)
  expect(html).toContain('Léa &amp; Axel&#x27;s wedding</h1>')
  expect(html).toContain('Stoneware tea set for six')

  await page.goto(WEDDING_PATH)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  const ogImageUrl = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(ogImageUrl).not.toBeNull()
  const ogImage = await page.request.get(ogImageUrl ?? '')
  expect(ogImage.status()).toBe(HTTP_OK)
  expect(ogImage.headers()['content-type']).toBe('image/png')
})

test('shop links go through the click route', async ({ page }) => {
  await page.goto(WEDDING_PATH)

  const shopLink = page.getByRole('link', { name: /^Shop/ })
  await expect(shopLink).toHaveAttribute(
    'href',
    `${API_URL}/v1/public/item-sources/${TEA_SET_SHOP_SOURCE_ID}/click`,
  )
  await expect(shopLink).toHaveAttribute('rel', 'sponsored noopener noreferrer')
  await expect(page.locator(`a[href="${TEA_SET_RAW_SHOP_URL}"]`)).toHaveCount(0)
})

test('a failing API shows the error state with a retry', async ({ page, consoleErrors }) => {
  await page.goto(`/l/${BROKEN_LIST_SLUG}`)

  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await expectNoAccessibilityViolations(page)
  expect(
    consoleErrors.every(
      (message) =>
        message.startsWith(FAILED_RESOURCE_ERROR) ||
        message.startsWith(ROUTE_ERROR_LOG) ||
        message.startsWith(SERVER_RENDER_ERROR),
    ),
  ).toBe(true)
  consoleErrors.length = 0
})
