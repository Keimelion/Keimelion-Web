import type { Page, Request } from '@playwright/test'
import type { ReservationsGetResponseInput } from '@keimelion/sdk/schemas'
import { CURRENT_USER_RESPONSE } from './support/api-fixtures'
import {
  TEA_SET_ID,
  TEA_SET_SHOP_SOURCE_ID,
  WEDDING_LIST_RESPONSE,
  WEDDING_SLUG,
  WEDDING_TITLE,
} from './support/public-list-fixtures'
import {
  acknowledgeConsoleErrors,
  expect,
  expectNoAccessibilityViolations,
  test,
} from './support/test'

const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_NO_CONTENT = 204
const HTTP_FORBIDDEN = 403
const FORBIDDEN_RESOURCE_ERROR =
  'Failed to load resource: the server responded with a status of 403 (Forbidden)'
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'
const FIXTURE_TIMESTAMP = '2026-12-01T10:00:00.000Z'
const RESERVATION_ID = '60000000-0000-4000-8000-000000000001'
const RESERVATION_TOKEN = 'rsv_e2e_manage_token'
const RESERVATION_PATH = `/r/${RESERVATION_ID}`
const RESERVATION_ROUTE = `GET /v1/reservations/${RESERVATION_ID}`
const CANCEL_ROUTE = `DELETE /v1/reservations/${RESERVATION_ID}`
const PUBLIC_LIST_ROUTE = `GET /v1/public/lists/${WEDDING_SLUG}`
const DIALOG_SELECTOR = '[role="alertdialog"]'

const RESERVATION: ReservationsGetResponseInput = {
  reservation: {
    id: RESERVATION_ID,
    reserverName: 'Camille',
    reserverEmail: null,
    quantityBooked: 1,
    createdAt: FIXTURE_TIMESTAMP,
    listItem: {
      id: TEA_SET_ID,
      quantityDesired: 1,
      item: {
        id: TEA_SET_ID,
        name: 'Stoneware tea set for six',
        description: null,
        gtin: null,
        imageId: null,
        image: null,
        createdByUserId: null,
        createdAt: FIXTURE_TIMESTAMP,
        updatedAt: FIXTURE_TIMESTAMP,
      },
    },
    list: {
      id: WEDDING_LIST_RESPONSE.list.id,
      slug: WEDDING_SLUG,
      title: WEDDING_TITLE,
      owner: CURRENT_USER_RESPONSE.user,
    },
  },
}

function isReservationRequest(request: Request): boolean {
  return request.url() === `${API_URL}/v1/reservations/${RESERVATION_ID}`
}

async function openManageLink(page: Page): Promise<string | null> {
  const reservationRequest = page.waitForRequest(
    (request) => isReservationRequest(request) && request.method() === 'GET',
  )
  await page.goto(`${RESERVATION_PATH}#token=${RESERVATION_TOKEN}`)
  return (await reservationRequest).headerValue('authorization')
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`manage a reservation in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
      const size = `${String(viewport.width)} px`

      test(`a guest opens the cancel link and cancels at ${size}`, async ({ page, api }) => {
        await page.setViewportSize(viewport)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        api.respond(RESERVATION_ROUTE, { status: HTTP_OK, body: RESERVATION })
        api.respond(PUBLIC_LIST_ROUTE, { status: HTTP_OK, body: WEDDING_LIST_RESPONSE })
        const requestedUrls: string[] = []
        page.on('request', (request) => requestedUrls.push(request.url()))

        const authorization = await openManageLink(page)

        expect(authorization).toBe(`Bearer ${RESERVATION_TOKEN}`)
        await expect(
          page.getByRole('heading', { level: 1, name: 'Stoneware tea set for six' }),
        ).toBeVisible()
        expect(new URL(page.url()).hash).toBe('')
        expect(requestedUrls.filter((url) => url.includes(RESERVATION_TOKEN))).toEqual([])
        await expect(page.getByRole('link', { name: /^Go to the shop/ })).toHaveAttribute(
          'href',
          `${API_URL}/v1/public/item-sources/${TEA_SET_SHOP_SOURCE_ID}/click`,
        )
        await expect(page.getByRole('heading', { name: WEDDING_TITLE })).toBeVisible()
        await expectNoAccessibilityViolations(page)

        await page.getByRole('button', { name: 'Cancel my reservation' }).click()
        const sheet = page.getByRole('alertdialog', { name: 'Cancel this reservation?' })
        await expect(sheet).toBeVisible()
        await expectNoAccessibilityViolations(page, DIALOG_SELECTOR)
        api.respond(CANCEL_ROUTE, { status: HTTP_NO_CONTENT, body: undefined })
        const cancelRequest = page.waitForRequest(
          (request) => isReservationRequest(request) && request.method() === 'DELETE',
        )
        await sheet.getByRole('button', { name: 'Yes, cancel it' }).click()
        expect(await (await cancelRequest).headerValue('authorization')).toBe(
          `Bearer ${RESERVATION_TOKEN}`,
        )

        await expect(page.getByRole('heading', { name: 'Reservation cancelled' })).toBeFocused()
        await expect(page.getByRole('link', { name: 'Back to the list' })).toHaveAttribute(
          'href',
          `/l/${WEDDING_SLUG}`,
        )
        await expectNoAccessibilityViolations(page)
      })
    }
  })
}

for (const viewport of [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]) {
  test(`a signed-in visitor keeps the app navigation on the reservation page at ${String(viewport.width)} px`, async ({
    page,
    api,
    context,
    baseURL,
  }) => {
    await page.setViewportSize(viewport)
    await context.addCookies([{ name: 'keimelion_web_session', value: 'user', url: baseURL ?? '' }])
    api.respond(RESERVATION_ROUTE, { status: HTTP_OK, body: RESERVATION })
    api.respond(PUBLIC_LIST_ROUTE, { status: HTTP_OK, body: WEDDING_LIST_RESPONSE })

    await openManageLink(page)

    await expect(
      page.getByRole('heading', { level: 1, name: 'Stoneware tea set for six' }),
    ).toBeVisible()
    await expect(
      page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'My lists' }),
    ).toBeVisible()
    await expectNoAccessibilityViolations(page)
  })
}

test('a link that no longer works says so and points to the list', async ({
  page,
  api,
  consoleErrors,
}) => {
  await page.setViewportSize(MOBILE_VIEWPORT)
  await page.goto('/')
  await page.evaluate(
    ({ reservationId, listSlug, listItemId, token }) => {
      localStorage.setItem(
        'keimelion_reservations',
        JSON.stringify({ [reservationId]: { listSlug, listItemId, token } }),
      )
    },
    {
      reservationId: RESERVATION_ID,
      listSlug: WEDDING_SLUG,
      listItemId: TEA_SET_ID,
      token: RESERVATION_TOKEN,
    },
  )
  api.respond(RESERVATION_ROUTE, {
    status: HTTP_FORBIDDEN,
    body: { message: 'Invalid token', code: 'RESERVATION_TOKEN_INVALID', metadata: {} },
  })

  await page.goto(RESERVATION_PATH)

  await expect(page.getByRole('heading', { name: 'This link no longer works' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'See the list' })).toHaveAttribute(
    'href',
    `/l/${WEDDING_SLUG}`,
  )
  await expectNoAccessibilityViolations(page)
  acknowledgeConsoleErrors(consoleErrors, [FORBIDDEN_RESOURCE_ERROR])
})
