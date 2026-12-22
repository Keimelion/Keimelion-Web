import type { Locator, Page } from '@playwright/test'
import type { ReservationsCreateResponseInput } from '@keimelion/sdk/schemas'
import {
  expectFocusRingOnFocusedElement,
  expectNoInfiniteAnimation,
  expectNothingMoves,
  expectTouchTargetsOfAtLeast44Px,
} from './support/a11y-checks'
import {
  GUEST_RESERVATION_ID,
  GUEST_RESERVATION_RESPONSE,
  GUEST_RESERVATION_ROUTE,
  OWNER_LIST,
  OWNER_LIST_ID,
  OWNER_LIST_ITEMS_RESPONSE,
  OWNER_LIST_ITEMS_ROUTE,
  OWNER_LIST_ROUTE,
  OWNER_LISTS_RESPONSE,
} from './support/a11y-fixtures'
import { LISTS_ROUTE } from './support/api-fixtures'
import type { MockApi } from './support/mock-api'
import {
  INSPIRATION_SLUG,
  STROLLER_NAME,
  TEA_SET_ID,
  WEDDING_LIST_RESPONSE,
  WEDDING_SLUG,
} from './support/public-list-fixtures'
import {
  acknowledgeConsoleErrors,
  expect,
  expectNoAccessibilityViolations,
  test,
} from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const VIEWPORTS = [MOBILE_VIEWPORT, DESKTOP_VIEWPORT]
const COLOR_SCHEMES = ['light', 'dark'] as const
const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_NO_CONTENT = 204
const HTTP_NOT_FOUND = 404
const DOCUMENT_NOT_FOUND_ERROR =
  'Failed to load resource: the server responded with a status of 404 (Not Found)'
const MAX_TAB_STOPS = 30
const TABS_INSIDE_DIALOG = 12
const WEDDING_PATH = `/l/${WEDDING_SLUG}`
const INSPIRATION_PATH = `/en/inspiration/${INSPIRATION_SLUG}`
const RESERVATION_TOKEN = 'rsv_e2e_a11y_token'
const RESERVATION_PATH = `/r/${GUEST_RESERVATION_ID}#token=${RESERVATION_TOKEN}`
const PUBLIC_LIST_ROUTE = `GET /v1/public/lists/${WEDDING_SLUG}`
const CREATE_RESERVATION_ROUTE = 'POST /v1/reservations'
const CANCEL_RESERVATION_ROUTE = `DELETE /v1/reservations/${GUEST_RESERVATION_ID}`

interface ScreenContext {
  page: Page
  api: MockApi
}

interface A11yScreen {
  name: string
  isSignedIn: boolean
  open: (context: ScreenContext) => Promise<void>
}

const NEW_RESERVATION: ReservationsCreateResponseInput = {
  reservation: {
    id: GUEST_RESERVATION_ID,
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

const SCREENS: readonly A11yScreen[] = [
  {
    name: 'log in',
    isSignedIn: false,
    open: async ({ page }) => {
      await page.goto('/auth/login')
      await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()
    },
  },
  {
    name: 'my lists',
    isSignedIn: true,
    open: async ({ page, api }) => {
      api.respond(LISTS_ROUTE, { status: HTTP_OK, body: OWNER_LISTS_RESPONSE })
      await page.goto('/lists')
      await expect(page.getByRole('link', { name: OWNER_LIST.title })).toBeVisible()
    },
  },
  {
    name: 'list editor',
    isSignedIn: true,
    open: async ({ page, api }) => {
      await openListEditor(page, api)
    },
  },
  {
    name: 'add a gift',
    isSignedIn: true,
    open: async ({ page, api }) => {
      await openListEditor(page, api)
      await addGiftTrigger(page).click()
      await expect(page.getByRole('dialog', { name: 'Add a gift' })).toBeVisible()
    },
  },
  {
    name: 'public list',
    isSignedIn: false,
    open: async ({ page }) => {
      await openPublicList(page)
    },
  },
  {
    name: 'reserve',
    isSignedIn: false,
    open: async ({ page }) => {
      await openPublicList(page)
      await reserveTrigger(page).click()
      await expect(page.getByRole('dialog')).toBeVisible()
    },
  },
  {
    name: 'inspiration index',
    isSignedIn: false,
    open: async ({ page }) => {
      await page.goto('/en/inspiration')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    },
  },
  {
    name: 'inspiration occasion',
    isSignedIn: false,
    open: async ({ page }) => {
      await page.goto('/en/inspiration/occasion/birth')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    },
  },
  {
    name: 'inspiration list',
    isSignedIn: false,
    open: async ({ page }) => {
      await openInspirationList(page)
    },
  },
  {
    name: 'add from an inspiration list',
    isSignedIn: false,
    open: async ({ page }) => {
      await openInspirationList(page)
      await giftAddTrigger(page).click()
      await expect(page.getByRole('dialog')).toBeVisible()
    },
  },
  {
    name: 'manage reservation',
    isSignedIn: false,
    open: async ({ page, api }) => {
      await openManageReservation(page, api)
    },
  },
  {
    name: 'profile',
    isSignedIn: true,
    open: async ({ page }) => {
      await page.goto('/profile')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    },
  },
  {
    name: 'legal',
    isSignedIn: false,
    open: async ({ page }) => {
      await page.goto('/legal')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    },
  },
]

const GUEST_PAGES = ['/', '/browse', '/auth/signup', '/auth/forgot-password', '/feedback']
const SIGNED_IN_PAGES = ['/lists/new', '/profile']

function addGiftTrigger(page: Page): Locator {
  return page.getByRole('button', { name: 'Add a gift', exact: true }).locator('visible=true')
}

function reserveTrigger(page: Page): Locator {
  return page.getByRole('button', { name: /^Reserve Stoneware/ })
}

async function openPublicList(page: Page): Promise<void> {
  await page.goto(WEDDING_PATH)
  await expect(reserveTrigger(page)).toBeVisible()
}

function giftAddTrigger(page: Page): Locator {
  return page.getByRole('button', { name: `Add ${STROLLER_NAME}` })
}

async function openInspirationList(page: Page): Promise<void> {
  await page.goto(INSPIRATION_PATH)
  await expect(giftAddTrigger(page)).toBeVisible()
}

async function openManageReservation(page: Page, api: MockApi): Promise<void> {
  api.respond(GUEST_RESERVATION_ROUTE, { status: HTTP_OK, body: GUEST_RESERVATION_RESPONSE })
  api.respond(PUBLIC_LIST_ROUTE, { status: HTTP_OK, body: WEDDING_LIST_RESPONSE })
  await page.goto(RESERVATION_PATH)
  await expect(page.getByRole('button', { name: 'Cancel my reservation' })).toBeVisible()
}

async function openListEditor(page: Page, api: MockApi): Promise<void> {
  api.respond(OWNER_LIST_ROUTE, { status: HTTP_OK, body: { list: OWNER_LIST } })
  api.respond(OWNER_LIST_ITEMS_ROUTE, { status: HTTP_OK, body: OWNER_LIST_ITEMS_RESPONSE })
  await page.goto(`/lists/${OWNER_LIST_ID}`)
  await expect(page.getByRole('list', { name: 'Gifts on this list' })).toBeVisible()
}

async function signIn(page: Page, baseURL: string | undefined): Promise<void> {
  await page
    .context()
    .addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
}

async function tabThroughPage(page: Page, remainingStops: number): Promise<string[]> {
  if (remainingStops === 0) return []
  await page.keyboard.press('Tab')
  const isOnPage = await page.evaluate(() => document.activeElement !== document.body)
  if (!isOnPage) return []
  const control = await expectFocusRingOnFocusedElement(page)
  return [control, ...(await tabThroughPage(page, remainingStops - 1))]
}

async function expectFocusTrappedIn(
  page: Page,
  dialog: Locator,
  remainingStops: number,
): Promise<void> {
  if (remainingStops === 0) return
  await page.keyboard.press('Tab')
  await expect(dialog.locator(':focus')).toHaveCount(1)
  await expectFocusRingOnFocusedElement(page)
  await expectFocusTrappedIn(page, dialog, remainingStops - 1)
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`accessibility in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const viewport of VIEWPORTS) {
      const size = `${String(viewport.width)} px`
      const isDesktop = viewport === DESKTOP_VIEWPORT

      for (const screen of SCREENS) {
        test(`${screen.name} has no axe violation at ${size}`, async ({ page, api, baseURL }) => {
          await page.setViewportSize(viewport)
          if (screen.isSignedIn) await signIn(page, baseURL)
          await screen.open({ page, api })

          await expectNoAccessibilityViolations(page)
          if (!isDesktop) await expectTouchTargetsOfAtLeast44Px(page)
        })
      }
    }
  })
}

test.describe('touch targets at 390 px', () => {
  test.use({ viewport: MOBILE_VIEWPORT })

  for (const path of GUEST_PAGES) {
    test(`${path} keeps every control at 44 × 44 px or more`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading').first()).toBeVisible()

      await expectTouchTargetsOfAtLeast44Px(page)
    })
  }

  for (const path of SIGNED_IN_PAGES) {
    test(`${path} keeps every control at 44 × 44 px or more`, async ({ page, baseURL }) => {
      await signIn(page, baseURL)
      await page.goto(path)
      await expect(page.getByRole('heading').first()).toBeVisible()

      await expectTouchTargetsOfAtLeast44Px(page)
    })
  }
})

test.describe('keyboard', () => {
  for (const screen of SCREENS) {
    test(`every stop on ${screen.name} shows the focus ring`, async ({ page, api, baseURL }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      if (screen.isSignedIn) await signIn(page, baseURL)
      await screen.open({ page, api })

      expect((await tabThroughPage(page, MAX_TAB_STOPS)).length).toBeGreaterThan(0)
    })
  }

  for (const viewport of VIEWPORTS) {
    const size = `${String(viewport.width)} px`

    test(`the reserve sheet traps focus, closes on Esc and gives focus back at ${size}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await openPublicList(page)

      await reserveTrigger(page).focus()
      await page.keyboard.press('Enter')
      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      await expectFocusTrappedIn(page, dialog, TABS_INSIDE_DIALOG)

      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(reserveTrigger(page)).toBeFocused()
    })

    test(`the add sheet of an inspiration list traps focus, closes on Esc and gives focus back at ${size}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await openInspirationList(page)

      await giftAddTrigger(page).focus()
      await page.keyboard.press('Enter')
      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      await expectFocusTrappedIn(page, dialog, TABS_INSIDE_DIALOG)

      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(giftAddTrigger(page)).toBeFocused()
    })

    test(`the add a gift dialog traps focus, closes on Esc and gives focus back at ${size}`, async ({
      page,
      api,
      baseURL,
    }) => {
      await page.setViewportSize(viewport)
      await signIn(page, baseURL)
      await openListEditor(page, api)

      const trigger = addGiftTrigger(page)
      await trigger.focus()
      await page.keyboard.press('Enter')
      const dialog = page.getByRole('dialog', { name: 'Add a gift' })
      await expect(dialog).toBeVisible()
      await expectFocusTrappedIn(page, dialog, TABS_INSIDE_DIALOG)

      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(trigger).toBeFocused()
    })

    test(`the cancel confirmation traps focus, closes on Esc and gives focus back at ${size}`, async ({
      page,
      api,
    }) => {
      await page.setViewportSize(viewport)
      await openManageReservation(page, api)

      const trigger = page.getByRole('button', { name: 'Cancel my reservation' })
      await trigger.focus()
      await page.keyboard.press('Enter')
      const dialog = page.getByRole('alertdialog', { name: 'Cancel this reservation?' })
      await expect(dialog).toBeVisible()
      await expectFocusTrappedIn(page, dialog, TABS_INSIDE_DIALOG)

      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(trigger).toBeFocused()
    })
  }
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  for (const viewport of VIEWPORTS) {
    const size = `${String(viewport.width)} px`

    test(`reserving shows the wrapped gift at once, without confetti, at ${size}`, async ({
      page,
      api,
    }) => {
      await page.setViewportSize(viewport)
      api.respond(CREATE_RESERVATION_ROUTE, { status: HTTP_CREATED, body: NEW_RESERVATION })
      await openPublicList(page)

      await reserveTrigger(page).click()
      const dialog = page.getByRole('dialog')
      await dialog.getByLabel(/^Your first name/).fill('Camille')
      await dialog.getByRole('button', { name: 'Reserve this gift' }).click()

      await expect(dialog.getByText("it's yours, Camille!")).toBeVisible()
      await expect(page.getByTestId('confetti')).toHaveCount(0)
      await expectNoInfiniteAnimation(page)
      await expectNothingMoves(page)

      await dialog.getByRole('button', { name: 'Back to the list' }).click()
      await expect(page.locator('[data-mode="wrap"] > svg')).toHaveCount(1)
      await expectNothingMoves(page)
    })

    test(`cancelling unwraps the gift at once at ${size}`, async ({ page, api }) => {
      await page.setViewportSize(viewport)
      await openManageReservation(page, api)

      await page.getByRole('button', { name: 'Cancel my reservation' }).click()
      api.respond(CANCEL_RESERVATION_ROUTE, { status: HTTP_NO_CONTENT, body: undefined })
      await page
        .getByRole('alertdialog', { name: 'Cancel this reservation?' })
        .getByRole('button', { name: 'Yes, cancel it' })
        .click()

      await expect(page.getByRole('heading', { name: 'Reservation cancelled' })).toBeFocused()
      await expect(page.locator('[data-mode="unwrap"] > svg')).toHaveCount(0)
      await expectNothingMoves(page)
    })
  }

  for (const screen of SCREENS) {
    test(`${screen.name} stands still at 390 px`, async ({ page, api, baseURL }) => {
      await page.setViewportSize(MOBILE_VIEWPORT)
      if (screen.isSignedIn) await signIn(page, baseURL)
      await screen.open({ page, api })

      await expectNoInfiniteAnimation(page)
      await expectNothingMoves(page)
    })
  }

  test('a list just created is unfolded at once', async ({ page, api, baseURL }) => {
    await signIn(page, baseURL)
    api.respond(LISTS_ROUTE, { status: HTTP_OK, body: OWNER_LISTS_RESPONSE })
    await page.goto(`/lists?created=${OWNER_LIST_ID}`)

    await expect(page.getByRole('link', { name: OWNER_LIST.title })).toBeVisible()
    await expectNothingMoves(page)
  })

  test('the lost parcel does not float', async ({ page, consoleErrors }) => {
    const response = await page.goto('/no-such-page')

    expect(response?.status()).toBe(HTTP_NOT_FOUND)
    await expectNoInfiniteAnimation(page)
    await expectNothingMoves(page)
    acknowledgeConsoleErrors(consoleErrors, [DOCUMENT_NOT_FOUND_ERROR])
  })
})
