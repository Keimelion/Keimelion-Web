import type { Page, Response } from '@playwright/test'
import type { ReservationsCreateResponseInput } from '@keimelion/sdk/schemas'
import { TEA_SET_ID, TEA_SET_SHOP_SOURCE_ID, WEDDING_SLUG } from './support/public-list-fixtures'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_CREATED = 201
const HTTP_NO_CONTENT = 204
const HTTP_CONFLICT = 409
const CONFLICT_RESOURCE_ERROR =
  'Failed to load resource: the server responded with a status of 409 (Conflict)'
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'
const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? 'http://localhost:3002'
const RESERVATION_ID = '60000000-0000-4000-8000-000000000002'
const RESERVATION_TOKEN = 'rsv_e2e_new_token'
const CREATE_RESERVATION_ROUTE = 'POST /v1/reservations'
const CANCEL_RESERVATION_ROUTE = `DELETE /v1/reservations/${RESERVATION_ID}`
const WEDDING_PATH = `/l/${WEDDING_SLUG}`
const DEVICE_RESERVATIONS_KEY = 'keimelion_reservations'
const DIALOG_SELECTOR = '[role="dialog"]'
const RSC_HEADER = 'rsc'
const PREFETCH_HEADER = 'next-router-prefetch'

const GUEST_RESERVATION: ReservationsCreateResponseInput = {
  reservation: {
    id: RESERVATION_ID,
    listItemId: TEA_SET_ID,
    userId: null,
    reserverName: 'Camille',
    reserverEmail: null,
    quantityBooked: 1,
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  listItem: { id: TEA_SET_ID, quantityReservedTotal: 1, itemStatus: 'reserved' },
  token: RESERVATION_TOKEN,
}

function isServerRefresh(response: Response): boolean {
  const requestHeaders = response.request().headers()
  return (
    requestHeaders[RSC_HEADER] === '1' &&
    requestHeaders[PREFETCH_HEADER] === undefined &&
    new URL(response.url()).pathname === WEDDING_PATH &&
    response.ok()
  )
}

function sheet(page: Page): ReturnType<Page['getByRole']> {
  return page.getByRole('dialog')
}

async function reserveAsGuest(page: Page): Promise<void> {
  await page.getByRole('button', { name: /^Reserve Stoneware/ }).click()
  await sheet(page)
    .getByLabel(/^Your first name/)
    .fill('Camille')
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`reserve in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
      const size = `${String(viewport.width)} px`

      test(`a guest reserves a gift without an account at ${size}`, async ({ page, api }) => {
        await page.setViewportSize(viewport)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        api.respond(CREATE_RESERVATION_ROUTE, { status: HTTP_CREATED, body: GUEST_RESERVATION })
        await page.goto(WEDDING_PATH)

        await reserveAsGuest(page)
        await expectNoAccessibilityViolations(page)
        const listRefreshed = page.waitForResponse(isServerRefresh)
        await sheet(page).getByRole('button', { name: 'Reserve this gift' }).click()
        await listRefreshed

        await expect(sheet(page).getByText("it's yours, Camille!")).toBeVisible()
        await expect(sheet(page).getByRole('link', { name: /^Go to the shop/ })).toHaveAttribute(
          'href',
          `${API_URL}/v1/public/item-sources/${TEA_SET_SHOP_SOURCE_ID}/click`,
        )
        await expect(
          sheet(page).getByRole('textbox', { name: 'Link to cancel your reservation' }),
        ).toHaveValue(`${WEB_APP_URL}/r/${RESERVATION_ID}#token=${RESERVATION_TOKEN}`)
        await expectNoAccessibilityViolations(page, DIALOG_SELECTOR)

        await sheet(page).getByRole('button', { name: 'Back to the list' }).click()
        await expect(page.getByText("You're giving this")).toBeVisible()
        const stored = await page.evaluate(
          (key) => localStorage.getItem(key),
          DEVICE_RESERVATIONS_KEY,
        )
        expect(JSON.parse(stored ?? '{}')).toEqual({
          [RESERVATION_ID]: {
            listSlug: WEDDING_SLUG,
            listItemId: TEA_SET_ID,
            token: RESERVATION_TOKEN,
          },
        })
      })
    }
  })
}

test('cancelling from the confirmation unwraps the gift on the list', async ({ page, api }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT)
  api.respond(CREATE_RESERVATION_ROUTE, { status: HTTP_CREATED, body: GUEST_RESERVATION })
  api.respond(CANCEL_RESERVATION_ROUTE, { status: HTTP_NO_CONTENT, body: undefined })
  await page.goto(WEDDING_PATH)
  await reserveAsGuest(page)
  await sheet(page).getByRole('button', { name: 'Reserve this gift' }).click()

  await sheet(page).getByRole('button', { name: 'Cancel my reservation' }).click()

  await expect(page.locator('[data-mode="unwrap"]')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('[data-mode="unwrap"]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Reserve Stoneware/ })).toBeVisible()
})

test('a gift taken a moment before says so kindly', async ({ page, api, consoleErrors }) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  api.respond(CREATE_RESERVATION_ROUTE, {
    status: HTTP_CONFLICT,
    body: { message: 'Conflict', code: 'CONFLICT', metadata: {} },
  })
  await page.goto(WEDDING_PATH)

  await reserveAsGuest(page)
  await sheet(page).getByRole('button', { name: 'Reserve this gift' }).click()

  await expect(sheet(page).getByRole('heading', { name: 'Someone was quicker!' })).toBeVisible()
  await sheet(page).getByRole('button', { name: 'See available gifts' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(consoleErrors).toEqual([CONFLICT_RESOURCE_ERROR])
  consoleErrors.length = 0
})

test('logging in from the sheet comes back to the list', async ({ page }) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  await page.goto(WEDDING_PATH)

  await page.getByRole('button', { name: /^Reserve Stoneware/ }).click()

  await expect(sheet(page).getByRole('link', { name: 'Log in instead' })).toHaveAttribute(
    'href',
    `/auth/login?next=%2Fl%2F${WEDDING_SLUG}`,
  )
})
