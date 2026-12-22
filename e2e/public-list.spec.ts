import type { Page } from '@playwright/test'
import {
  BROKEN_LIST_SLUG,
  CASSEROLE_ID,
  EMPTY_LIST_SLUG,
  TEA_SET_RAW_SHOP_URL,
  TEA_SET_SHOP_SOURCE_ID,
  WEDDING_SLUG,
  WEDDING_TITLE,
} from './support/public-list-fixtures'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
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

function gifts(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('list', { name: 'Gifts' })
}

function visibleFilters(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('radiogroup', { name: 'Filter the gifts' }).locator('visible=true')
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`public list in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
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

      test(`the chips filter the gifts at ${size}`, async ({ page }) => {
        await page.setViewportSize(viewport)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto(WEDDING_PATH)

        await visibleFilters(page).getByRole('radio', { name: 'Available 3' }).click()
        await expect(gifts(page).getByRole('listitem')).toHaveCount(3)
        await expect(page.getByText('Already reserved')).toHaveCount(0)

        await visibleFilters(page).getByRole('radio', { name: 'Under €50 1' }).click()
        await expect(gifts(page).getByRole('listitem')).toHaveCount(1)
        await expect(gifts(page).locator('p', { hasText: 'Monstera deliciosa' })).toBeVisible()

        await visibleFilters(page).getByRole('radio', { name: 'Kitchen' }).click()
        await expect(gifts(page).getByRole('listitem')).toHaveCount(2)
        await expectNoAccessibilityViolations(page)
      })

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
        ).toHaveText(['Inspiration'])
        await expectNoAccessibilityViolations(page)
        expect(consoleErrors).toEqual([DOCUMENT_NOT_FOUND_ERROR])
        consoleErrors.length = 0
      })

      test(`a list without gifts shows its empty state at ${size}`, async ({ page }) => {
        await page.setViewportSize(viewport)
        await page.goto(`/l/${EMPTY_LIST_SLUG}`)

        await expect(page.getByRole('heading', { level: 1, name: 'Our first flat' })).toBeVisible()
        await expect(page.getByRole('heading', { name: 'No gifts yet' })).toBeVisible()
        await expect(page.getByRole('radiogroup')).toHaveCount(0)
        await expectNoAccessibilityViolations(page)
      })
    }
  })
}

test('the note of the owner follows the description', async ({ page }) => {
  await page.goto(WEDDING_PATH)

  await expect(page.getByText('“Thank you for being there with us.”')).toBeVisible()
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

test('shop links go through the click route and the affiliate note links to the legal page', async ({
  page,
}) => {
  await page.goto(WEDDING_PATH)

  const shopLink = page.getByRole('link', { name: /^Shop/ })
  await expect(shopLink).toHaveAttribute(
    'href',
    `${API_URL}/v1/public/item-sources/${TEA_SET_SHOP_SOURCE_ID}/click`,
  )
  await expect(shopLink).toHaveAttribute('rel', 'sponsored noopener noreferrer')
  await expect(page.locator(`a[href="${TEA_SET_RAW_SHOP_URL}"]`)).toHaveCount(0)
  await expect(
    page.getByRole('link', { name: 'About affiliate links' }).locator('visible=true'),
  ).toHaveAttribute('href', '/en/legal#affiliate-links')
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
