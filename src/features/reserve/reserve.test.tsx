import { screen, waitFor, within } from '@testing-library/react'
import type { RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type {
  OccasionTypeSummaryParsed,
  ReservationsCreateRequestInput,
  ReservationsCreateResponseParsed,
  UsersListReservationsResponseParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PublicListView } from '@/features/public-list/components/public-list-view'
import type { PublicListItem } from '@/features/public-list/public-list'
import { DEVICE_RESERVATIONS_KEY, parseDeviceReservations } from '@/lib/device-reservations'
import {
  buildListItem,
  buildPublicList,
  buildShopSource,
  WEDDING_SLUG,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { ReserveErrorKinds, resolveReserveError } from './reserve-errors'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ refresh: vi.fn() }))
vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/l/lea-axel',
}))

const reservationsApi = vi.hoisted(() => ({
  createReservation:
    vi.fn<(input: ReservationsCreateRequestInput) => Promise<ReservationsCreateResponseParsed>>(),
}))
vi.mock('@/data-access/reservations/reservations.api', () => reservationsApi)

const usersApi = vi.hoisted(() => ({
  fetchMyReservations: vi.fn<() => Promise<UsersListReservationsResponseParsed>>(),
}))
vi.mock('@/data-access/users/users.api', () => usersApi)

const TEA_SET_ID = '10000000-0000-4000-8000-000000000001'
const LAMP_ID = '10000000-0000-4000-8000-000000000003'
const RESERVATION_ID = '30000000-0000-4000-8000-000000000001'
const RESERVATION_TOKEN = 'rsv_token_123'
const LIST_ID = '40000000-0000-4000-8000-000000000001'
const ACCESS_TOKEN_KEY = 'keimelion_access_token'
const REFRESH_TOKEN_KEY = 'keimelion_refresh_token'
const WEDDING: OccasionTypeSummaryParsed = {
  id: WEDDING_TYPE_ID,
  slug: 'wedding',
  label: 'Wedding',
  emoji: null,
}

const TEA_SET = buildListItem({
  id: TEA_SET_ID,
  name: 'Stoneware tea set for six',
  sources: [buildShopSource('64.00')],
})
const PLANT = buildListItem({
  id: '10000000-0000-4000-8000-000000000008',
  name: 'Monstera deliciosa',
})
const RUG = buildListItem({
  id: '10000000-0000-4000-8000-000000000009',
  name: 'Wool rug',
  itemStatus: 'reserved',
})
const LAMP = buildListItem({
  id: LAMP_ID,
  name: 'Brass bedside lamp',
  quantityDesired: 6,
  quantityReservedTotal: 2,
})

interface SuccessInput {
  listItem: PublicListItem
  quantityBooked: number
  reserverName: string | null
  token: string | null
}

function successResponse(input: SuccessInput): ReservationsCreateResponseParsed {
  return {
    reservation: {
      id: RESERVATION_ID,
      listItemId: input.listItem.id,
      userId: null,
      reserverName: input.reserverName,
      reserverEmail: null,
      quantityBooked: input.quantityBooked,
      createdAt: new Date(),
    },
    listItem: {
      id: input.listItem.id,
      quantityReservedTotal: input.quantityBooked,
      itemStatus: 'reserved',
    },
    ...(input.token === null ? {} : { token: input.token }),
  }
}

function apiError(status: number, code: ApiError['code'], issuePath: string | null): ApiError {
  return new ApiError({
    status,
    code,
    message: code,
    metadata:
      issuePath === null ? {} : { issues: [{ path: issuePath, code: 'invalid', message: 'x' }] },
  })
}

function myReservations(listItems: PublicListItem[]): UsersListReservationsResponseParsed {
  return {
    items: listItems.map((listItem) => ({
      reservation: { id: RESERVATION_ID, quantityBooked: 1, createdAt: new Date() },
      listItem: {
        id: listItem.id,
        name: listItem.item.name,
        quantityDesired: listItem.quantityDesired,
        imageId: null,
        image: null,
        sources: [],
        categories: [],
      },
      list: {
        id: LIST_ID,
        slug: WEDDING_SLUG,
        title: 'Wedding',
        occasionTypeId: null,
        eventDate: null,
        ownerDisplayName: null,
      },
    })),
    pagination: { page: 1, limit: 100, total: listItems.length, totalPages: 1 },
  }
}

function signIn(): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, 'access')
  localStorage.setItem(REFRESH_TOKEN_KEY, 'refresh')
}

function listView(items: PublicListItem[], isSignedIn: boolean): React.JSX.Element {
  return <PublicListView list={buildPublicList(items)} occasion={WEDDING} isSignedIn={isSignedIn} />
}

function renderList(items: PublicListItem[], isSignedIn: boolean): RenderResult {
  if (isSignedIn) signIn()
  return renderWithQueryClient(listView(items, isSignedIn))
}

function sheet(): HTMLElement {
  return screen.getByRole('dialog')
}

async function openGuestForm(user: ReturnType<typeof userEvent.setup>): Promise<void> {
  await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))
}

beforeEach(() => {
  localStorage.clear()
  mockDesktopViewport(false)
  router.refresh.mockReset()
  reservationsApi.createReservation.mockReset()
  usersApi.fetchMyReservations.mockReset()
  usersApi.fetchMyReservations.mockResolvedValue(myReservations([]))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('reserve sheet', () => {
  it('opens the guest form at once, with a way to log in that comes back here', async () => {
    const user = userEvent.setup()
    renderList([TEA_SET], false)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))

    expect(within(sheet()).getByRole('heading', { name: 'Reserve this gift' })).toBeInTheDocument()
    expect(sheet()).toHaveTextContent("Reserve it so nobody else buys it. Léa won't know it's you.")
    expect(within(sheet()).getByLabelText(/^Your first name/)).toBeInTheDocument()
    expect(within(sheet()).getByRole('link', { name: 'Log in instead' })).toHaveAttribute(
      'href',
      `/auth/login?next=%2Fl%2F${WEDDING_SLUG}`,
    )
    expect(within(sheet()).queryByRole('spinbutton')).not.toBeInTheDocument()
  })

  it('asks a guest for a first name before calling the API', async () => {
    const user = userEvent.setup()
    renderList([TEA_SET], false)
    await openGuestForm(user)

    expect(within(sheet()).getByText('Only to send you the link to cancel.')).toBeInTheDocument()
    expect(within(sheet()).getByRole('link', { name: 'privacy policy' })).toHaveAttribute(
      'href',
      '/en/legal#privacy',
    )
    await user.type(within(sheet()).getByLabelText(/^Email/), 'not-an-email')
    await user.click(within(sheet()).getByRole('button', { name: 'Reserve this gift' }))

    expect(await within(sheet()).findByText('Tell us your first name.')).toBeInTheDocument()
    expect(within(sheet()).getByText("This email doesn't look right.")).toBeInTheDocument()
    expect(reservationsApi.createReservation).not.toHaveBeenCalled()
  })

  it('reserves as a guest, keeps the token on this device and shows the manage link', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation.mockResolvedValue(
      successResponse({
        listItem: TEA_SET,
        quantityBooked: 1,
        reserverName: 'Camille',
        token: RESERVATION_TOKEN,
      }),
    )
    renderList([TEA_SET], false)
    await openGuestForm(user)

    await user.type(within(sheet()).getByLabelText(/^Your first name/), '  Camille ')
    await user.click(within(sheet()).getByRole('button', { name: 'Reserve this gift' }))

    expect(reservationsApi.createReservation).toHaveBeenCalledWith({
      listItemId: TEA_SET_ID,
      quantityBooked: 1,
      reserverName: 'Camille',
      reserverEmail: null,
    })
    expect(
      await within(sheet()).findByRole('heading', {
        name: /it's yours, Camille!\s*Stoneware tea set for six reserved/,
      }),
    ).toBeInTheDocument()
    expect(within(sheet()).getByRole('link', { name: /^Go to the shop · €64/ })).toHaveAttribute(
      'href',
      `/v1/public/item-sources/${TEA_SET.item.sources[0]?.id ?? ''}/click`,
    )
    const manageLink = within(sheet()).getByRole('textbox', {
      name: 'Link to cancel your reservation',
    })
    expect(manageLink).toHaveValue(
      `${window.location.origin}/r/${RESERVATION_ID}#token=${RESERVATION_TOKEN}`,
    )
    expect(parseDeviceReservations(localStorage.getItem(DEVICE_RESERVATIONS_KEY))).toEqual([
      {
        reservationId: RESERVATION_ID,
        listSlug: WEDDING_SLUG,
        listItemId: TEA_SET_ID,
        token: RESERVATION_TOKEN,
      },
    ])
    expect(router.refresh).toHaveBeenCalled()

    await user.click(within(sheet()).getByRole('button', { name: 'Back to the list' }))
    expect(await screen.findByText("You're giving this")).toBeInTheDocument()
  })

  it('lets a signed-in user reserve directly, without a name field or manage link', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation.mockResolvedValue(
      successResponse({ listItem: TEA_SET, quantityBooked: 1, reserverName: null, token: null }),
    )
    renderList([TEA_SET], true)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))
    expect(within(sheet()).queryByLabelText(/^Your first name/)).not.toBeInTheDocument()

    expect(reservationsApi.createReservation).toHaveBeenCalledWith({
      listItemId: TEA_SET_ID,
      quantityBooked: 1,
      reserverName: null,
      reserverEmail: null,
    })
    expect(await within(sheet()).findByText("it's yours!")).toBeInTheDocument()
    expect(within(sheet()).queryByRole('textbox')).not.toBeInTheDocument()
    expect(localStorage.getItem(DEVICE_RESERVATIONS_KEY)).toBeNull()
  })

  it('offers a stepper capped at what is left when several are wanted', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation.mockResolvedValue(
      successResponse({ listItem: LAMP, quantityBooked: 4, reserverName: null, token: null }),
    )
    renderList([LAMP], true)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Brass/ }))
    const stepper = within(sheet()).getByRole('spinbutton', { name: 'How many are you offering?' })
    expect(stepper).toHaveAttribute('max', '4')
    expect(within(sheet()).getByText('Up to 4, 2 are already taken.')).toBeInTheDocument()
    await user.clear(stepper)
    await user.type(stepper, '9')
    await user.click(within(sheet()).getByRole('button', { name: 'Reserve this gift' }))

    expect(reservationsApi.createReservation).toHaveBeenCalledWith(
      expect.objectContaining({ quantityBooked: 4 }),
    )
  })

  it('says kindly that someone was quicker and points to the available gifts', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation.mockRejectedValue(
      apiError(HttpStatus.CONFLICT, ErrorCode.CONFLICT, null),
    )
    renderList([TEA_SET, LAMP, PLANT, RUG], true)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))

    expect(
      await within(sheet()).findByRole('heading', { name: 'Someone was quicker!' }),
    ).toBeInTheDocument()
    expect(router.refresh).toHaveBeenCalled()
    await user.click(within(sheet()).getByRole('button', { name: 'See available gifts' }))

    const filters = await screen.findByRole('group', { name: 'Filter the gifts' })
    expect(within(filters).getByRole('button', { name: 'Available', pressed: true })).toBeVisible()
  })

  it('goes back to the whole list after a conflict when the list is too short for filters', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation.mockRejectedValue(
      apiError(HttpStatus.CONFLICT, ErrorCode.CONFLICT, null),
    )
    renderList([TEA_SET, LAMP, RUG], true)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))
    await user.click(await within(sheet()).findByRole('button', { name: 'See available gifts' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(screen.getByText('Wool rug', { selector: 'p' })).toBeInTheDocument()
  })

  it('shows the field the API rejected and asks to wait after too many tries', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation
      .mockRejectedValueOnce(
        apiError(HttpStatus.UNPROCESSABLE_ENTITY, ErrorCode.UNPROCESSABLE_ENTITY, 'reserverEmail'),
      )
      .mockRejectedValueOnce(
        apiError(HttpStatus.TOO_MANY_REQUESTS, ErrorCode.RATE_LIMIT_EXCEEDED, null),
      )
    renderList([TEA_SET], false)
    await openGuestForm(user)
    await user.type(within(sheet()).getByLabelText(/^Your first name/), 'Camille')

    await user.click(within(sheet()).getByRole('button', { name: 'Reserve this gift' }))
    expect(await within(sheet()).findByText("This email doesn't look right.")).toBeInTheDocument()

    await user.click(within(sheet()).getByRole('button', { name: 'Reserve this gift' }))
    expect(await within(sheet()).findByRole('alert')).toHaveTextContent(
      'Too many tries. Try again in a minute.',
    )
  })

  it('shows the guest form directly on desktop, with a way to log in instead', async () => {
    mockDesktopViewport(true)
    const user = userEvent.setup()
    renderList([TEA_SET], false)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))

    expect(within(sheet()).getByLabelText(/^Your first name/)).toBeInTheDocument()
    expect(within(sheet()).getByRole('link', { name: 'Log in instead' })).toHaveAttribute(
      'href',
      `/auth/login?next=%2Fl%2F${WEDDING_SLUG}`,
    )
  })

  it('remembers on reload that the signed-in user reserved a gift', async () => {
    usersApi.fetchMyReservations.mockResolvedValue(myReservations([TEA_SET]))
    renderList([TEA_SET, LAMP], true)

    expect(await screen.findByText("You're giving this")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Reserve\s*Brass/ })).toBeInTheDocument()
  })

  it('falls back to the guest path when the signed-in session is gone from this device', async () => {
    const user = userEvent.setup()
    renderWithQueryClient(listView([TEA_SET], true))

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))

    expect(within(sheet()).getByLabelText(/^Your first name/)).toBeInTheDocument()
    expect(usersApi.fetchMyReservations).not.toHaveBeenCalled()
  })

  it('asks a signed-in user to log in again when the API takes them for a guest', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation.mockRejectedValue(
      apiError(HttpStatus.BAD_REQUEST, ErrorCode.RESERVATION_REQUIRES_RESERVER_NAME, null),
    )
    renderList([TEA_SET], true)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))

    const alert = await within(sheet()).findByRole('alert')
    expect(alert).toHaveTextContent('Your session has expired. Log in again to reserve this gift.')
    expect(within(alert).getByRole('link', { name: 'Log in again' })).toHaveAttribute(
      'href',
      `/auth/login?next=%2Fl%2F${WEDDING_SLUG}`,
    )
  })

  it('lowers the quantity to what is left once the list is refreshed', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation.mockRejectedValueOnce(
      apiError(HttpStatus.UNPROCESSABLE_ENTITY, ErrorCode.UNPROCESSABLE_ENTITY, 'quantityBooked'),
    )
    const { rerender } = renderList([LAMP], true)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Brass/ }))
    const stepper = within(sheet()).getByRole('spinbutton', { name: 'How many are you offering?' })
    await user.clear(stepper)
    await user.type(stepper, '4')
    await user.click(within(sheet()).getByRole('button', { name: 'Reserve this gift' }))
    expect(await within(sheet()).findByRole('alert')).toHaveTextContent(/more than what's left/)

    rerender(listView([{ ...LAMP, quantityReservedTotal: 5 }], true))
    await user.click(within(sheet()).getByRole('button', { name: 'Reserve this gift' }))

    expect(reservationsApi.createReservation).toHaveBeenLastCalledWith(
      expect.objectContaining({ quantityBooked: 1 }),
    )
  })

  it('keeps the sheet open to explain that the gift was removed from the list', async () => {
    const user = userEvent.setup()
    reservationsApi.createReservation.mockRejectedValue(
      apiError(HttpStatus.NOT_FOUND, ErrorCode.NOT_FOUND, null),
    )
    const { rerender } = renderList([TEA_SET], true)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))
    expect(await within(sheet()).findByRole('alert')).toBeInTheDocument()
    rerender(listView([], true))

    expect(within(sheet()).getByRole('alert')).toHaveTextContent(
      'This gift is no longer on the list.',
    )
  })

  it('still marks the first gift as reserved when another one is opened meanwhile', async () => {
    const user = userEvent.setup()
    const reservation = Promise.withResolvers<ReservationsCreateResponseParsed>()
    reservationsApi.createReservation.mockReturnValue(reservation.promise)
    renderList([TEA_SET, LAMP], true)

    await user.click(screen.getByRole('button', { name: /^Reserve\s*Stoneware/ }))
    await user.keyboard('{Escape}')
    await user.click(await screen.findByRole('button', { name: /^Reserve\s*Brass/ }))
    usersApi.fetchMyReservations.mockResolvedValue(myReservations([TEA_SET]))
    reservation.resolve(
      successResponse({ listItem: TEA_SET, quantityBooked: 1, reserverName: null, token: null }),
    )
    await user.keyboard('{Escape}')

    expect(await screen.findByText("You're giving this")).toBeInTheDocument()
  })
})

describe('resolveReserveError', () => {
  it('branches on error codes, never on messages', () => {
    expect(
      resolveReserveError(
        apiError(HttpStatus.BAD_REQUEST, ErrorCode.RESERVATION_REQUIRES_RESERVER_NAME, null),
      ),
    ).toEqual({
      kind: ReserveErrorKinds.FIELD,
      field: 'reserverName',
      messageId: 'reserve.guest.name_required',
    })
    expect(resolveReserveError(apiError(0, ClientErrorCode.NETWORK_ERROR, null))).toMatchObject({
      messageId: 'reserve.errors.unreachable',
    })
    expect(
      resolveReserveError(
        apiError(HttpStatus.UNPROCESSABLE_ENTITY, ErrorCode.UNPROCESSABLE_ENTITY, 'quantityBooked'),
      ),
    ).toEqual({
      kind: ReserveErrorKinds.ROOT,
      messageId: 'reserve.errors.quantity_too_high',
      isListOutdated: true,
    })
    expect(resolveReserveError(new Error('boom'))).toMatchObject({
      messageId: 'reserve.errors.unexpected',
    })
  })

  it('explains that the gifts of an inspiration list cannot be reserved', () => {
    expect(
      resolveReserveError(
        apiError(HttpStatus.CONFLICT, ErrorCode.INSPIRATION_LIST_NOT_RESERVABLE, null),
      ),
    ).toEqual({
      kind: ReserveErrorKinds.ROOT,
      messageId: 'reserve.errors.example_list',
      isListOutdated: false,
    })
  })
})
