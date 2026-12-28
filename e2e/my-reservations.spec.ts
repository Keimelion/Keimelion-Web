import type { BrowserContext, Request } from '@playwright/test'
import type {
  UserReservationSummaryInput,
  UsersListReservationsResponseInput,
} from '@keimelion/sdk/schemas'
import { OWNER_LISTS_RESPONSE } from './support/a11y-fixtures'
import { calendarDateIn, LISTS_ROUTE, MY_RESERVATIONS_ROUTE } from './support/api-fixtures'
import {
  EMPTY_LIST_RESPONSE,
  EMPTY_LIST_SLUG,
  LAMP_ID,
  TEA_SET_ID,
  TEA_SET_SHOP_SOURCE_ID,
  WEDDING_LIST_RESPONSE,
  WEDDING_SLUG,
  WEDDING_TITLE,
} from './support/public-list-fixtures'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_NO_CONTENT = 204
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000
const TEA_SET_RESERVATION_ID = '60000000-0000-4000-8000-000000000011'
const LAMP_RESERVATION_ID = '60000000-0000-4000-8000-000000000012'
const FLAT_RESERVATION_ID = '60000000-0000-4000-8000-000000000013'
const FLAT_ITEM_ID = '10000000-0000-4000-8000-000000000099'
const WEDDING_IN_DAYS = 26
const CANCEL_TEA_SET_ROUTE = `DELETE /v1/reservations/${TEA_SET_RESERVATION_ID}`
const TEA_SET_NAME = 'Stoneware tea set for six'
const FLAT_TITLE = EMPTY_LIST_RESPONSE.list.title
const TEA_SET_SOURCES =
  WEDDING_LIST_RESPONSE.list.items.find(({ id }) => id === TEA_SET_ID)?.item.sources ?? []

function reservation(
  reservationId: string,
  listItemId: string,
  name: string,
  list: UserReservationSummaryInput['list'],
  sources: UserReservationSummaryInput['listItem']['sources'] = [],
): UserReservationSummaryInput {
  return {
    reservation: {
      id: reservationId,
      quantityBooked: 1,
      createdAt: new Date(Date.now() - 2 * MILLISECONDS_PER_DAY).toISOString(),
    },
    listItem: {
      id: listItemId,
      name,
      quantityDesired: 1,
      imageId: null,
      image: null,
      sources,
      categories: [],
    },
    list,
  }
}

const WEDDING_LIST = {
  id: WEDDING_LIST_RESPONSE.list.id,
  slug: WEDDING_SLUG,
  title: WEDDING_TITLE,
  occasionTypeId: WEDDING_LIST_RESPONSE.list.occasionTypeId,
  eventDate: calendarDateIn(WEDDING_IN_DAYS),
  ownerDisplayName: 'Léa',
}

const FLAT_LIST = {
  id: '50000000-0000-4000-8000-000000000002',
  slug: EMPTY_LIST_SLUG,
  title: FLAT_TITLE,
  occasionTypeId: null,
  eventDate: null,
  ownerDisplayName: null,
}

function reservationsResponse(
  items: UserReservationSummaryInput[],
): UsersListReservationsResponseInput {
  return { items, pagination: { page: 1, limit: 20, total: items.length, totalPages: 1 } }
}

const THREE_RESERVATIONS = reservationsResponse([
  reservation(TEA_SET_RESERVATION_ID, TEA_SET_ID, TEA_SET_NAME, WEDDING_LIST, TEA_SET_SOURCES),
  reservation(FLAT_RESERVATION_ID, FLAT_ITEM_ID, 'Linen tea towels', FLAT_LIST),
  reservation(LAMP_RESERVATION_ID, LAMP_ID, 'Brass bedside lamp', WEDDING_LIST),
])

const TWO_RESERVATIONS_LEFT = reservationsResponse(
  THREE_RESERVATIONS.items.filter(({ reservation: { id } }) => id !== TEA_SET_RESERVATION_ID),
)

async function signIn(context: BrowserContext, baseURL: string | undefined): Promise<void> {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
}

function isTeaSetCancel(request: Request): boolean {
  return (
    request.method() === 'DELETE' &&
    request.url() === `${API_URL}/v1/reservations/${TEA_SET_RESERVATION_ID}`
  )
}

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`my reservations in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('My lists on mobile groups the gifts by list and cancels after a confirmation', async ({
      page,
      api,
    }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      api.respond(MY_RESERVATIONS_ROUTE, { status: HTTP_OK, body: THREE_RESERVATIONS })
      await page.goto('/lists')

      await expect(page.getByRole('heading', { level: 2, name: "Gifts I'm giving" })).toBeVisible()
      const wedding = page.getByRole('region', { name: WEDDING_TITLE })
      await expect(wedding.getByRole('listitem')).toHaveCount(2)
      await expect(wedding.getByText(/^in \d+ days$/)).toBeVisible()
      const flat = page.getByRole('region', { name: FLAT_TITLE })
      await expect(flat).toBeVisible()
      await expect(flat.getByText(/^in \d+ (days|months)$/)).toHaveCount(0)
      await expect(
        page.getByRole('region', { name: "Gifts I'm giving", exact: true }).getByText('Add a date'),
      ).toHaveCount(0)
      await expect(page.getByRole('link', { name: TEA_SET_NAME, exact: true })).toHaveAttribute(
        'href',
        `/r/${TEA_SET_RESERVATION_ID}`,
      )
      await expect(page.getByText('€64 · reserved 2 days ago')).toBeVisible()
      await expect(
        page.getByRole('link', { name: `Shop ${TEA_SET_NAME}, opens in a new tab` }),
      ).toHaveAttribute('href', `${API_URL}/v1/public/item-sources/${TEA_SET_SHOP_SOURCE_ID}/click`)
      await expectNoAccessibilityViolations(page)

      const cancelTeaSet = {
        click: async (): Promise<void> => {
          await page.getByRole('button', { name: `Cancel ${TEA_SET_NAME}` }).click()
          await expect(
            page.getByRole('alertdialog', { name: 'Cancel this reservation?' }),
          ).toBeVisible()
        },
      }
      const cancelRequests: Request[] = []
      page.on('request', (request) => {
        if (isTeaSetCancel(request)) cancelRequests.push(request)
      })
      await cancelTeaSet.click()
      await expectNoAccessibilityViolations(page)
      await page.getByRole('button', { name: 'Keep my reservation' }).click()
      await expect(page.getByRole('link', { name: TEA_SET_NAME, exact: true })).toBeVisible()

      api.respond(CANCEL_TEA_SET_ROUTE, { status: HTTP_NO_CONTENT, body: undefined })
      api.respond(MY_RESERVATIONS_ROUTE, { status: HTTP_OK, body: TWO_RESERVATIONS_LEFT })
      await cancelTeaSet.click()
      await page.getByRole('button', { name: 'Yes, cancel it' }).click()
      await expect(page.getByText(`Reservation cancelled: ${TEA_SET_NAME}`).last()).toBeVisible()
      await expect(page.getByRole('link', { name: TEA_SET_NAME, exact: true })).toHaveCount(0)
      await expect(page.getByRole('link', { name: 'Brass bedside lamp' })).toBeVisible()
      expect(cancelRequests).toHaveLength(1)
    })

    test('My lists on desktop shows the reservations full width in two columns', async ({
      page,
      api,
    }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      api.respond(MY_RESERVATIONS_ROUTE, { status: HTTP_OK, body: THREE_RESERVATIONS })
      await page.goto('/lists')

      const section = page.getByRole('region', { name: "Gifts I'm giving", exact: true })
      await expect(
        section.getByRole('heading', { level: 2, name: "Gifts I'm giving" }),
      ).toBeVisible()
      const wedding = section.getByRole('region', { name: WEDDING_TITLE })
      const flat = section.getByRole('region', { name: FLAT_TITLE })
      await expect(wedding.getByRole('heading', { level: 3 })).toBeVisible()
      await expect(flat).toBeVisible()
      const weddingBox = await wedding.boundingBox()
      const flatBox = await flat.boundingBox()
      expect(flatBox?.x ?? 0).toBeGreaterThan((weddingBox?.x ?? 0) + (weddingBox?.width ?? 0))
      await expectNoAccessibilityViolations(page)
    })

    test('My lists shows the polka-dot gift when nothing is reserved', async ({ page, api }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      api.respond(LISTS_ROUTE, { status: HTTP_OK, body: OWNER_LISTS_RESPONSE })
      await page.goto('/lists')

      await expect(page.getByRole('heading', { name: 'No gift reserved yet' })).toBeVisible()
      await expect(
        page.getByText(
          'When someone sends you their list, the gifts you give them get wrapped here, with the shop link.',
        ),
      ).toBeVisible()
      await expectNoAccessibilityViolations(page)
    })
  })
}
