import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type {
  OccasionTypesListResponseParsed,
  PublicListDetailParsed,
  ReservationDetailParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DEVICE_RESERVATIONS_KEY,
  parseDeviceReservations,
  readStoredDeviceReservations,
  saveDeviceReservation,
} from '@/lib/device-reservations'
import {
  buildListItem,
  buildPublicList,
  buildShopSource,
  FIXTURE_DATE,
  LEA_ID,
  WEDDING_LIST_ID,
  WEDDING_SLUG,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { enMessages } from '@/lib/i18n/messages/en'
import { renderWithQueryClient } from '@/test/test-utils'
import { IntlProvider } from 'react-intl'
import { ManageReservation } from './components/manage-reservation'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const reservationsApi = vi.hoisted(() => ({
  fetchReservation:
    vi.fn<(reservationId: string, token: string | null) => Promise<ReservationDetailParsed>>(),
  cancelReservation: vi.fn<(reservationId: string, token: string | null) => Promise<void>>(),
}))
vi.mock('@/data-access/reservations/reservations.api', () => reservationsApi)

const publicListsApi = vi.hoisted(() => ({
  fetchPublicList: vi.fn<(slug: string) => Promise<PublicListDetailParsed>>(),
}))
vi.mock('@/data-access/public-lists/public-lists.api', () => publicListsApi)

const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)

const sessionClient = vi.hoisted(() => ({
  apiClient: {},
  refreshAccessToken: vi.fn<() => Promise<string>>(),
}))
vi.mock('@/data-access/_shared/client', () => sessionClient)

const notifications = vi.hoisted(() => ({ notifyError: vi.fn() }))
vi.mock('@/lib/notify', () => notifications)

const RESERVATION_ID = '30000000-0000-4000-8000-000000000001'
const RESERVATION_TOKEN = 'rsv_token_123'
const TRUNCATED_TOKEN = 'rsv_tok'
const TEA_SET_ID = '10000000-0000-4000-8000-000000000001'
const ACCESS_TOKEN_KEY = 'keimelion_access_token'
const REFRESH_TOKEN_KEY = 'keimelion_refresh_token'
const PAGE_PATH = `/r/${RESERVATION_ID}`
const LIST_PATH = `/l/${WEDDING_SLUG}`
const SHOP_LINK_NAME = /^Go to the shop · €64/

const TEA_SET = buildListItem({
  id: TEA_SET_ID,
  name: 'Stoneware tea set for six',
  sources: [buildShopSource('64.00')],
})

const RESERVATION: ReservationDetailParsed = {
  id: RESERVATION_ID,
  reserverName: 'Camille',
  reserverEmail: null,
  quantityBooked: 2,
  createdAt: FIXTURE_DATE,
  listItem: {
    id: TEA_SET_ID,
    quantityDesired: 2,
    item: {
      id: TEA_SET_ID,
      name: 'Stoneware tea set for six',
      description: null,
      gtin: null,
      imageId: null,
      image: null,
      createdByUserId: null,
      createdAt: FIXTURE_DATE,
      updatedAt: FIXTURE_DATE,
    },
  },
  list: {
    id: WEDDING_LIST_ID,
    slug: WEDDING_SLUG,
    title: "Léa & Axel's wedding",
    owner: {
      id: LEA_ID,
      email: 'lea@example.com',
      username: 'Léa',
      firstName: null,
      lastName: null,
      authProvider: 'email',
      role: 'user',
      avatarImageId: null,
      avatar: null,
      isCgvAccepted: true,
      cgvAcceptedAt: FIXTURE_DATE,
      isMarketingOptedIn: false,
      emailPreferences: { news: false, giftReserved: true },
      locale: 'en',
      defaultCurrency: 'EUR',
      emailVerifiedAt: FIXTURE_DATE,
      emailVerificationDeadlineAt: null,
      lastActiveAt: null,
      createdAt: FIXTURE_DATE,
      updatedAt: FIXTURE_DATE,
    },
  },
}

function apiError(status: number, code: ApiError['code']): ApiError {
  return new ApiError({ status, code, message: code, metadata: {} })
}

function openPage(hash: string): void {
  window.history.replaceState(null, '', `${PAGE_PATH}${hash}`)
  renderWithQueryClient(<ManageReservation reservationId={RESERVATION_ID} />)
}

function rememberOnDevice(): void {
  saveDeviceReservation({
    reservationId: RESERVATION_ID,
    listSlug: WEDDING_SLUG,
    listItemId: TEA_SET_ID,
    token: RESERVATION_TOKEN,
  })
}

function signIn(): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, 'access')
  localStorage.setItem(REFRESH_TOKEN_KEY, 'refresh')
}

function storedReservationIds(): string[] {
  return parseDeviceReservations(readStoredDeviceReservations()).map(
    ({ reservationId }) => reservationId,
  )
}

async function openCancelSheet(): Promise<HTMLElement> {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Cancel my reservation' }))
  return screen.findByRole('alertdialog', { name: 'Cancel this reservation?' })
}

beforeEach(() => {
  reservationsApi.fetchReservation.mockResolvedValue(RESERVATION)
  reservationsApi.cancelReservation.mockResolvedValue(undefined)
  sessionClient.refreshAccessToken.mockResolvedValue('fresh-access')
  publicListsApi.fetchPublicList.mockResolvedValue(buildPublicList([TEA_SET]))
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([
    { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  ])
})

afterEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('ManageReservation', () => {
  it('takes the token out of the address bar and keeps it on this device', async () => {
    openPage(`#token=${RESERVATION_TOKEN}`)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Stoneware tea set for six' }),
    ).toBeInTheDocument()
    expect(window.location.hash).toBe('')
    expect(window.location.pathname).toBe(PAGE_PATH)
    expect(reservationsApi.fetchReservation).toHaveBeenCalledWith(RESERVATION_ID, RESERVATION_TOKEN)
    expect(JSON.parse(localStorage.getItem(DEVICE_RESERVATIONS_KEY) ?? '{}')).toEqual({
      [RESERVATION_ID]: {
        listSlug: WEDDING_SLUG,
        listItemId: TEA_SET_ID,
        token: RESERVATION_TOKEN,
      },
    })
  })

  it('shows the wrapped gift, its list, the quantity, the shop and the cancel action', async () => {
    openPage(`#token=${RESERVATION_TOKEN}`)

    expect(await screen.findByText('your gift for Léa')).toBeInTheDocument()
    const list = screen.getByRole('region', { name: 'The list' })
    expect(within(list).getByRole('heading', { name: "Léa & Axel's wedding" })).toBeInTheDocument()
    expect(await within(list).findByText('Wedding')).toBeInTheDocument()
    expect(
      await screen.findByText(
        (_content, element) =>
          element?.tagName === 'P' &&
          element.textContent.includes('reserved by Camille · 2 reserved'),
      ),
    ).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: SHOP_LINK_NAME })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See the whole list' })).toHaveAttribute(
      'href',
      LIST_PATH,
    )
    expect(screen.getByRole('button', { name: 'Cancel my reservation' })).toBeInTheDocument()
  })

  it('uses the token remembered on this device when the link has none', async () => {
    rememberOnDevice()
    openPage('')

    await screen.findByRole('heading', { level: 1, name: 'Stoneware tea set for six' })
    expect(reservationsApi.fetchReservation).toHaveBeenCalledWith(RESERVATION_ID, RESERVATION_TOKEN)
  })

  it('lets a logged-in reserver open the page with their account, without a token', async () => {
    signIn()
    openPage('')

    await screen.findByRole('heading', { level: 1, name: 'Stoneware tea set for six' })
    expect(reservationsApi.fetchReservation).toHaveBeenCalledWith(RESERVATION_ID, null)
  })

  it('offers to log in when there is neither a token nor a session', async () => {
    openPage('')

    expect(
      await screen.findByRole('heading', { name: 'This link no longer works' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Log in to see my reservation' })).toHaveAttribute(
      'href',
      `/auth/login?next=${encodeURIComponent(PAGE_PATH)}`,
    )
    expect(reservationsApi.fetchReservation).not.toHaveBeenCalled()
  })

  it('says the link no longer works on an invalid token, with the list it knows', async () => {
    rememberOnDevice()
    reservationsApi.fetchReservation.mockRejectedValue(
      apiError(HttpStatus.FORBIDDEN, ErrorCode.RESERVATION_TOKEN_INVALID),
    )
    openPage('')

    expect(
      await screen.findByRole('heading', { name: 'This link no longer works' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See the list' })).toHaveAttribute('href', LIST_PATH)
    expect(screen.getByRole('link', { name: 'Log in to see my reservation' })).toBeInTheDocument()
    expect(storedReservationIds()).toEqual([])
  })

  it('does not offer to log in again to a reserver who is already logged in', async () => {
    signIn()
    reservationsApi.fetchReservation.mockRejectedValue(
      apiError(HttpStatus.FORBIDDEN, ErrorCode.FORBIDDEN),
    )
    openPage('')

    expect(
      await screen.findByRole('heading', { name: 'This link no longer works' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Log in/ })).not.toBeInTheDocument()
  })

  it('falls back to the token kept on this device when the link token is rejected', async () => {
    rememberOnDevice()
    reservationsApi.fetchReservation.mockImplementation((_reservationId, token) =>
      token === TRUNCATED_TOKEN
        ? Promise.reject(apiError(HttpStatus.FORBIDDEN, ErrorCode.RESERVATION_TOKEN_INVALID))
        : Promise.resolve(RESERVATION),
    )
    openPage(`#token=${TRUNCATED_TOKEN}`)

    await screen.findByRole('heading', { level: 1, name: 'Stoneware tea set for six' })
    expect(reservationsApi.fetchReservation).toHaveBeenLastCalledWith(
      RESERVATION_ID,
      RESERVATION_TOKEN,
    )
    expect(parseDeviceReservations(readStoredDeviceReservations())).toEqual([
      expect.objectContaining({ reservationId: RESERVATION_ID, token: RESERVATION_TOKEN }),
    ])
  })

  it('renews an expired session once before saying the link no longer works', async () => {
    signIn()
    reservationsApi.fetchReservation
      .mockRejectedValueOnce(apiError(HttpStatus.FORBIDDEN, ErrorCode.FORBIDDEN))
      .mockResolvedValueOnce(RESERVATION)
    openPage('')

    await screen.findByRole('heading', { level: 1, name: 'Stoneware tea set for six' })
    expect(sessionClient.refreshAccessToken).toHaveBeenCalledOnce()
    expect(reservationsApi.fetchReservation).toHaveBeenCalledTimes(2)
  })

  it('says the link no longer works on a cancelled or unknown reservation', async () => {
    reservationsApi.fetchReservation.mockRejectedValue(
      apiError(HttpStatus.NOT_FOUND, ErrorCode.NOT_FOUND),
    )
    openPage(`#token=${RESERVATION_TOKEN}`)

    expect(
      await screen.findByRole('heading', { name: 'This link no longer works' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/en')
  })

  it('treats a malformed reservation id as a link that no longer works', async () => {
    window.history.replaceState(null, '', `/r/not-an-id#token=${RESERVATION_TOKEN}`)
    renderWithQueryClient(<ManageReservation reservationId="not-an-id" />)

    expect(
      await screen.findByRole('heading', { name: 'This link no longer works' }),
    ).toBeInTheDocument()
    expect(window.location.hash).toBe('')
    expect(screen.queryByRole('link', { name: /Log in/ })).not.toBeInTheDocument()
    expect(reservationsApi.fetchReservation).not.toHaveBeenCalled()
  })

  it('offers to try again when the reservation cannot be loaded', async () => {
    reservationsApi.fetchReservation.mockRejectedValueOnce(
      apiError(HttpStatus.INTERNAL_SERVER_ERROR, ErrorCode.INTERNAL_ERROR),
    )
    openPage(`#token=${RESERVATION_TOKEN}`)

    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Stoneware tea set for six' }),
    ).toBeInTheDocument()
    expect(reservationsApi.fetchReservation).toHaveBeenLastCalledWith(
      RESERVATION_ID,
      RESERVATION_TOKEN,
    )
  })

  it('keeps the reservation when the guest changes their mind in the sheet', async () => {
    openPage(`#token=${RESERVATION_TOKEN}`)
    const sheet = await openCancelSheet()

    await userEvent
      .setup()
      .click(within(sheet).getByRole('button', { name: 'Keep my reservation' }))

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })
    expect(reservationsApi.cancelReservation).not.toHaveBeenCalled()
  })

  it('cancels once, even on a double tap, then shows the cancelled state', async () => {
    openPage(`#token=${RESERVATION_TOKEN}`)
    const sheet = await openCancelSheet()

    const confirm = within(sheet).getByRole('button', { name: 'Yes, cancel it' })
    fireEvent.click(confirm)
    fireEvent.click(confirm)

    expect(await screen.findByRole('heading', { name: 'Reservation cancelled' })).toHaveFocus()
    expect(reservationsApi.cancelReservation).toHaveBeenCalledTimes(1)
    expect(reservationsApi.cancelReservation).toHaveBeenCalledWith(
      RESERVATION_ID,
      RESERVATION_TOKEN,
    )
    expect(
      screen.getByText("Stoneware tea set for six is available again on Léa's list."),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the list' })).toHaveAttribute(
      'href',
      LIST_PATH,
    )
    expect(storedReservationIds()).toEqual([])
  })

  it('says the link no longer works when the reservation was cancelled elsewhere', async () => {
    reservationsApi.cancelReservation.mockRejectedValue(
      apiError(HttpStatus.NOT_FOUND, ErrorCode.NOT_FOUND),
    )
    openPage(`#token=${RESERVATION_TOKEN}`)
    const sheet = await openCancelSheet()

    await userEvent.setup().click(within(sheet).getByRole('button', { name: 'Yes, cancel it' }))

    expect(
      await screen.findByRole('heading', { name: 'This link no longer works' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See the list' })).toHaveAttribute('href', LIST_PATH)
  })

  it('keeps the sheet open and explains a connection failure, so the guest can retry', async () => {
    reservationsApi.cancelReservation.mockRejectedValueOnce(
      apiError(0, ClientErrorCode.NETWORK_ERROR),
    )
    openPage(`#token=${RESERVATION_TOKEN}`)
    const sheet = await openCancelSheet()
    const user = userEvent.setup()

    await user.click(within(sheet).getByRole('button', { name: 'Yes, cancel it' }))

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledWith({
        title: "We couldn't reach Keimêlion. Check your connection and try again.",
      })
    })
    await user.click(within(sheet).getByRole('button', { name: 'Yes, cancel it' }))
    expect(
      await screen.findByRole('heading', { name: 'Reservation cancelled' }),
    ).toBeInTheDocument()
    expect(reservationsApi.cancelReservation).toHaveBeenCalledTimes(2)
  })

  it('still shows the reservation as cancelled when the page is opened again', async () => {
    signIn()
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const page = (
      <IntlProvider locale="en" messages={enMessages} defaultLocale="en">
        <QueryClientProvider client={queryClient}>
          <ManageReservation reservationId={RESERVATION_ID} />
        </QueryClientProvider>
      </IntlProvider>
    )
    window.history.replaceState(null, '', PAGE_PATH)
    const { unmount } = render(page)
    const sheet = await openCancelSheet()
    await userEvent.setup().click(within(sheet).getByRole('button', { name: 'Yes, cancel it' }))
    await screen.findByRole('heading', { name: 'Reservation cancelled' })
    unmount()

    render(page)

    expect(
      await screen.findByRole('heading', { name: 'Reservation cancelled' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel my reservation' })).not.toBeInTheDocument()
    expect(reservationsApi.fetchReservation).toHaveBeenCalledTimes(1)
    queryClient.clear()
  })
})
