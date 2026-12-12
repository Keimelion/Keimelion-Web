import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode, HttpStatus } from '@keimelion/sdk/enums'
import type {
  OccasionTypesListResponseParsed,
  UsersListReservationsQueryInput,
  UsersListReservationsResponseParsed,
} from '@keimelion/sdk/schemas'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getTimeAgo } from '@/lib/i18n/use-format-time-ago'
import {
  buildListItem,
  buildShopSource,
  WEDDING_LIST_ID,
  WEDDING_SLUG,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { reducedMotionPreference } from '@/test/reduced-motion-mock'
import { renderWithQueryClient } from '@/test/test-utils'
import { MyReservations } from './components/my-reservations'
import {
  collectUniqueReservations,
  groupReservationsByList,
  MyReservationsLayouts,
} from './my-reservations'
import type { MyReservation } from './my-reservations'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const usersApi = vi.hoisted(() => ({
  fetchMyReservations:
    vi.fn<
      (query: UsersListReservationsQueryInput) => Promise<UsersListReservationsResponseParsed>
    >(),
}))
vi.mock('@/data-access/users/users.api', () => usersApi)

const reservationsApi = vi.hoisted(() => ({
  cancelReservation: vi.fn<(reservationId: string, token: string | null) => Promise<void>>(),
}))
vi.mock('@/data-access/reservations/reservations.api', () => reservationsApi)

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

interface UndoToast {
  message: string
  undoLabel?: string
  onCommit: () => void
  onUndo: () => void
}

const undoToasts = vi.hoisted(() => ({ notifyWithUndo: vi.fn<(toast: UndoToast) => void>() }))
vi.mock('@/lib/notify-with-undo', () => undoToasts)

const UNWRAP_TIMEOUT_MS = 3000
const MILLISECONDS_PER_MINUTE = 60 * 1000
const MILLISECONDS_PER_DAY = 24 * 60 * MILLISECONDS_PER_MINUTE
const TWO_DAYS_AGO = new Date(Date.now() - 2 * MILLISECONDS_PER_DAY)
const TEA_SET_ID = '10000000-0000-4000-8000-000000000001'
const LAMP_ID = '10000000-0000-4000-8000-000000000002'
const BOOKS_ID = '10000000-0000-4000-8000-000000000003'
const TEA_SET_RESERVATION_ID = '30000000-0000-4000-8000-000000000001'
const LAMP_RESERVATION_ID = '30000000-0000-4000-8000-000000000002'
const BOOKS_RESERVATION_ID = '30000000-0000-4000-8000-000000000003'
const BABY_LIST_ID = 'd4d4d4d4-d4d4-4d4d-8d4d-d4d4d4d4d4d4'
const BABY_SLUG = 'baby-nour'
const WEDDING_TITLE = "Sam & Jo's wedding"

const WEDDING_LIST: MyReservation['list'] = {
  id: WEDDING_LIST_ID,
  slug: WEDDING_SLUG,
  title: WEDDING_TITLE,
  occasionTypeId: WEDDING_TYPE_ID,
  eventDate: null,
  ownerDisplayName: 'Sam',
}

const BABY_LIST: MyReservation['list'] = {
  id: BABY_LIST_ID,
  slug: BABY_SLUG,
  title: 'Baby Nour',
  occasionTypeId: null,
  eventDate: null,
  ownerDisplayName: null,
}

const TEA_SET = buildListItem({
  id: TEA_SET_ID,
  name: 'Stoneware tea set for six',
  sources: [buildShopSource('64.00')],
})

function buildReservation(
  reservationId: string,
  listItemId: string,
  name: string,
  list: MyReservation['list'],
  sources: MyReservation['listItem']['sources'] = [],
): MyReservation {
  return {
    reservation: { id: reservationId, quantityBooked: 1, createdAt: TWO_DAYS_AGO },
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

const TEA_SET_RESERVATION = buildReservation(
  TEA_SET_RESERVATION_ID,
  TEA_SET_ID,
  'Stoneware tea set for six',
  WEDDING_LIST,
  TEA_SET.item.sources,
)
const LAMP_RESERVATION = buildReservation(
  LAMP_RESERVATION_ID,
  LAMP_ID,
  'Brass bedside lamp',
  WEDDING_LIST,
)
const BOOKS_RESERVATION = buildReservation(
  BOOKS_RESERVATION_ID,
  BOOKS_ID,
  'Picture books, set of 5',
  BABY_LIST,
)

function reservationsPage(items: MyReservation[]): UsersListReservationsResponseParsed {
  return { items, pagination: { page: 1, limit: 20, total: items.length, totalPages: 1 } }
}

function renderMyReservations(): void {
  renderWithQueryClient(<MyReservations layout={MyReservationsLayouts.SCREEN} />)
}

function lastUndoToast(): UndoToast {
  const toast = undoToasts.notifyWithUndo.mock.lastCall?.[0]
  if (toast === undefined) throw new Error('No undo toast shown')
  return toast
}

async function cancelGift(giftName: string): Promise<void> {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: `Cancel ${giftName}` }))
  await user.click(await screen.findByRole('button', { name: 'Yes, cancel it' }))
}

async function cancelTeaSet(): Promise<void> {
  await cancelGift('Stoneware tea set for six')
}

beforeEach(() => {
  reducedMotionPreference.isReduced = true
  usersApi.fetchMyReservations.mockResolvedValue(
    reservationsPage([TEA_SET_RESERVATION, BOOKS_RESERVATION, LAMP_RESERVATION]),
  )
  reservationsApi.cancelReservation.mockResolvedValue(undefined)
  sessionClient.refreshAccessToken.mockResolvedValue('fresh-access')
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([
    { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  ])
})

afterEach(() => {
  reducedMotionPreference.isReduced = false
  vi.clearAllMocks()
})

describe('groupReservationsByList', () => {
  it('keeps the newest-first order of lists and gifts', () => {
    const groups = groupReservationsByList([
      TEA_SET_RESERVATION,
      BOOKS_RESERVATION,
      LAMP_RESERVATION,
    ])

    expect(
      groups.map(({ list, reservations }) => [
        list.title,
        reservations.map(({ listItem }) => listItem.name),
      ]),
    ).toEqual([
      [WEDDING_TITLE, ['Stoneware tea set for six', 'Brass bedside lamp']],
      ['Baby Nour', ['Picture books, set of 5']],
    ])
  })
})

describe('collectUniqueReservations', () => {
  it('drops a reservation repeated on the next page after the pages shifted', () => {
    const reservations = collectUniqueReservations([
      { items: [TEA_SET_RESERVATION, LAMP_RESERVATION] },
      { items: [LAMP_RESERVATION, BOOKS_RESERVATION] },
    ])

    expect(reservations).toEqual([TEA_SET_RESERVATION, LAMP_RESERVATION, BOOKS_RESERVATION])
  })
})

describe('getTimeAgo', () => {
  const now = Date.now()

  it('reads under a minute as just now', () => {
    expect(getTimeAgo(new Date(now - 30 * 1000), now)).toBeNull()
  })

  it('picks the largest elapsed unit', () => {
    expect(getTimeAgo(new Date(now - 5 * MILLISECONDS_PER_MINUTE), now)).toEqual({
      value: -5,
      unit: 'minute',
    })
    expect(getTimeAgo(TWO_DAYS_AGO, now)).toEqual({ value: -2, unit: 'day' })
    expect(getTimeAgo(new Date(now - 15 * MILLISECONDS_PER_DAY), now)).toEqual({
      value: -2,
      unit: 'week',
    })
  })

  it('never reads a date in the future as ahead', () => {
    expect(getTimeAgo(new Date(now + MILLISECONDS_PER_DAY), now)).toBeNull()
  })
})

describe('MyReservations', () => {
  it('groups the reservations by list, each headed by its title', async () => {
    renderMyReservations()

    const wedding = await screen.findByRole('region', { name: WEDDING_TITLE })
    expect(within(wedding).getByRole('heading', { level: 2 })).toHaveTextContent(WEDDING_TITLE)
    expect(within(wedding).getAllByRole('listitem')).toHaveLength(2)
    const baby = screen.getByRole('region', { name: 'Baby Nour' })
    expect(within(baby).getAllByRole('listitem')).toHaveLength(1)
  })

  it('shows the gift, its price, when it was reserved, the shop and the cancel button', async () => {
    renderMyReservations()

    const giftLink = await screen.findByRole('link', { name: 'Stoneware tea set for six' })
    expect(giftLink).toHaveAttribute('href', `/r/${TEA_SET_RESERVATION_ID}`)
    expect(await screen.findByText('€64 · reserved 2 days ago')).toBeInTheDocument()
    const shopLink = screen.getByRole('link', { name: /^Shop Stoneware tea set for six/ })
    expect(shopLink.getAttribute('href')).toMatch(/\/v1\/public\/item-sources\/.+\/click$/)
    expect(shopLink).toHaveAttribute('target', '_blank')
    expect(screen.getAllByText('reserved 2 days ago')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Cancel Brass bedside lamp' })).toBeInTheDocument()
  })

  it('removes a cancelled gift at once and deletes it only once the undo toast expires', async () => {
    renderMyReservations()

    await cancelTeaSet()

    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Stoneware tea set for six' })).toBeNull()
    })
    expect(lastUndoToast().message).toBe('Reservation cancelled: Stoneware tea set for six')
    expect(reservationsApi.cancelReservation).not.toHaveBeenCalled()

    usersApi.fetchMyReservations.mockResolvedValue(
      reservationsPage([BOOKS_RESERVATION, LAMP_RESERVATION]),
    )
    act(() => {
      lastUndoToast().onCommit()
    })

    await waitFor(() => {
      expect(reservationsApi.cancelReservation).toHaveBeenCalledWith(TEA_SET_RESERVATION_ID, null)
    })
    await waitFor(() => {
      expect(usersApi.fetchMyReservations).toHaveBeenCalledTimes(2)
    })
    expect(screen.queryByRole('link', { name: 'Stoneware tea set for six' })).toBeNull()
    expect(reservationsApi.cancelReservation).toHaveBeenCalledTimes(1)
  })

  it('keeps a cancelled gift gone when the reload after the delete fails', async () => {
    renderMyReservations()
    await cancelTeaSet()
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Stoneware tea set for six' })).toBeNull()
    })

    usersApi.fetchMyReservations.mockRejectedValue(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'Network error',
        metadata: {},
      }),
    )
    act(() => {
      lastUndoToast().onCommit()
    })

    await waitFor(() => {
      expect(usersApi.fetchMyReservations).toHaveBeenCalledTimes(2)
    })
    expect(screen.queryByRole('link', { name: 'Stoneware tea set for six' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Brass bedside lamp' })).toBeInTheDocument()
  })

  it('unwraps the gift first, then lets the row leave', async () => {
    reducedMotionPreference.isReduced = false
    renderMyReservations()

    await cancelTeaSet()

    expect(undoToasts.notifyWithUndo).not.toHaveBeenCalled()
    await waitFor(
      () => {
        expect(undoToasts.notifyWithUndo).toHaveBeenCalledTimes(1)
      },
      { timeout: UNWRAP_TIMEOUT_MS },
    )
  })

  it('asks for confirmation and keeps the gift when the reservation is kept', async () => {
    renderMyReservations()
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Cancel Stoneware tea set for six' }),
    )
    expect(
      screen.getByRole('alertdialog', { name: 'Cancel this reservation?' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Keep my reservation' }))

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).toBeNull()
    })
    expect(screen.getByRole('link', { name: 'Stoneware tea set for six' })).toBeInTheDocument()
    expect(undoToasts.notifyWithUndo).not.toHaveBeenCalled()
    expect(reservationsApi.cancelReservation).not.toHaveBeenCalled()
  })

  it('puts the gift back without any delete when Undo is pressed', async () => {
    renderMyReservations()

    await cancelTeaSet()
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Stoneware tea set for six' })).toBeNull()
    })
    act(() => {
      lastUndoToast().onUndo()
    })

    expect(
      await screen.findByRole('link', { name: 'Stoneware tea set for six' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel Stoneware tea set for six' })).toBeEnabled()
    expect(reservationsApi.cancelReservation).not.toHaveBeenCalled()
    expect(notifications.notifyError).not.toHaveBeenCalled()
  })

  it('deletes once under StrictMode, even on a double tap', async () => {
    renderWithQueryClient(
      <StrictMode>
        <MyReservations layout={MyReservationsLayouts.SCREEN} />
      </StrictMode>,
    )

    const user = userEvent.setup()
    await user.click(
      await screen.findByRole('button', { name: 'Cancel Stoneware tea set for six' }),
    )
    await user.dblClick(await screen.findByRole('button', { name: 'Yes, cancel it' }))
    await waitFor(() => {
      expect(undoToasts.notifyWithUndo).toHaveBeenCalledTimes(1)
    })
    act(() => {
      lastUndoToast().onCommit()
    })

    await waitFor(() => {
      expect(reservationsApi.cancelReservation).toHaveBeenCalledTimes(1)
    })
    expect(undoToasts.notifyWithUndo).toHaveBeenCalledTimes(1)
  })

  it('cancels several gifts in a row, each with its own toast', async () => {
    renderMyReservations()

    await cancelTeaSet()
    await cancelGift('Brass bedside lamp')

    await waitFor(() => {
      expect(undoToasts.notifyWithUndo).toHaveBeenCalledTimes(2)
    })
    await waitFor(() => {
      expect(screen.queryByRole('region', { name: WEDDING_TITLE })).toBeNull()
    })
    expect(screen.getByRole('region', { name: 'Baby Nour' })).toBeInTheDocument()
  })

  it('puts the gift back with a targeted message when the delete fails', async () => {
    reservationsApi.cancelReservation.mockRejectedValue(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'fetch failed',
        metadata: {},
      }),
    )
    renderMyReservations()

    await cancelTeaSet()
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Stoneware tea set for six' })).toBeNull()
    })
    act(() => {
      lastUndoToast().onCommit()
    })

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledWith({
        title: "We couldn't cancel Stoneware tea set for six",
        description: "We couldn't reach Keimêlion. Check your connection and try again.",
      })
    })
    expect(
      await screen.findByRole('link', { name: 'Stoneware tea set for six' }),
    ).toBeInTheDocument()
  })

  it('treats a reservation already cancelled elsewhere as cancelled', async () => {
    reservationsApi.cancelReservation.mockRejectedValue(
      new ApiError({
        status: HttpStatus.NOT_FOUND,
        code: ErrorCode.NOT_FOUND,
        message: 'Not found',
        metadata: {},
      }),
    )
    renderMyReservations()

    await cancelTeaSet()
    await waitFor(() => {
      expect(undoToasts.notifyWithUndo).toHaveBeenCalledTimes(1)
    })
    usersApi.fetchMyReservations.mockResolvedValue(
      reservationsPage([BOOKS_RESERVATION, LAMP_RESERVATION]),
    )
    act(() => {
      lastUndoToast().onCommit()
    })

    await waitFor(() => {
      expect(usersApi.fetchMyReservations).toHaveBeenCalledTimes(2)
    })
    expect(screen.queryByRole('link', { name: 'Stoneware tea set for six' })).toBeNull()
    expect(notifications.notifyError).not.toHaveBeenCalled()
  })

  it('loads the next page by itself once every loaded gift is cancelled', async () => {
    usersApi.fetchMyReservations.mockImplementation(({ page }) =>
      Promise.resolve(
        page === 1
          ? {
              items: [TEA_SET_RESERVATION],
              pagination: { page: 1, limit: 1, total: 2, totalPages: 2 },
            }
          : {
              items: [LAMP_RESERVATION],
              pagination: { page: 2, limit: 1, total: 2, totalPages: 2 },
            },
      ),
    )
    renderMyReservations()

    await cancelTeaSet()

    expect(await screen.findByRole('link', { name: 'Brass bedside lamp' })).toBeInTheDocument()
    expect(usersApi.fetchMyReservations).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 2 }),
    )
  })

  it('shows the polka-dot empty state when nothing is reserved', async () => {
    usersApi.fetchMyReservations.mockResolvedValue(reservationsPage([]))
    renderMyReservations()

    expect(await screen.findByRole('heading', { name: 'No gift reserved yet' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'When someone sends you their list, the gifts you give them get wrapped here, with the shop link.',
      ),
    ).toBeInTheDocument()
  })

  it('shows an error state that retries the load', async () => {
    usersApi.fetchMyReservations.mockRejectedValueOnce(
      new ApiError({
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        code: 'INTERNAL_ERROR',
        message: 'boom',
        metadata: {},
      }),
    )
    renderMyReservations()

    expect(
      await screen.findByRole('heading', { name: "We couldn't load your reservations" }),
    ).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('link', { name: 'Stoneware tea set for six' }),
    ).toBeInTheDocument()
  })

  it('shows no price and no shop for a gift added by hand', async () => {
    renderMyReservations()

    expect(await screen.findByRole('link', { name: 'Brass bedside lamp' })).toBeInTheDocument()
    expect(screen.getAllByText('reserved 2 days ago')).toHaveLength(2)
    expect(screen.getAllByRole('link', { name: /^Shop/ })).toHaveLength(1)
  })
})

describe('MyReservations list countdown', () => {
  const TODAY = new Date(2026, 11, 10)
  const BIRTH_TYPE_ID = 'b1b1b1b1-b1b1-4b1b-8b1b-b1b1b1b1b1b1'
  const COUNTDOWN_PATTERN = /\bin \d+ (days?|months?)\b|tomorrow!|it's today!|due in/

  function renderWithLists(
    weddingList: MyReservation['list'],
    babyList: MyReservation['list'],
  ): void {
    usersApi.fetchMyReservations.mockResolvedValue(
      reservationsPage([
        { ...TEA_SET_RESERVATION, list: weddingList },
        { ...BOOKS_RESERVATION, list: babyList },
      ]),
    )
    renderMyReservations()
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(TODAY)
    occasionTypesApi.fetchOccasionTypes.mockResolvedValue([
      { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
      { id: BIRTH_TYPE_ID, slug: 'birth', label: 'Birth', emoji: null },
    ])
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the countdown to the event in the header of a dated list', async () => {
    renderWithLists({ ...WEDDING_LIST, eventDate: '2027-01-05' }, BABY_LIST)

    const wedding = await screen.findByRole('region', { name: WEDDING_TITLE })
    expect(await within(wedding).findByText('in 26 days')).toBeInTheDocument()
  })

  it('shows no countdown and no add-a-date prompt on a list without a date', async () => {
    renderWithLists({ ...WEDDING_LIST, eventDate: '2027-01-05' }, BABY_LIST)

    const wedding = await screen.findByRole('region', { name: WEDDING_TITLE })
    expect(await within(wedding).findByText('in 26 days')).toBeInTheDocument()
    const baby = screen.getByRole('region', { name: 'Baby Nour' })
    expect(baby).not.toHaveTextContent(COUNTDOWN_PATTERN)
    expect(screen.queryByText('Add a date')).not.toBeInTheDocument()
  })

  it('shows no countdown once the event is past, like the list cards', async () => {
    renderWithLists(
      { ...WEDDING_LIST, eventDate: '2026-11-01' },
      { ...BABY_LIST, eventDate: '2026-12-11' },
    )

    const baby = await screen.findByRole('region', { name: 'Baby Nour' })
    expect(await within(baby).findByText('tomorrow!')).toBeInTheDocument()
    const wedding = screen.getByRole('region', { name: WEDDING_TITLE })
    expect(wedding).not.toHaveTextContent(COUNTDOWN_PATTERN)
  })

  it('shows the due month for a birth list', async () => {
    renderWithLists(WEDDING_LIST, {
      ...BABY_LIST,
      occasionTypeId: BIRTH_TYPE_ID,
      eventDate: '2027-03-20',
    })

    const baby = await screen.findByRole('region', { name: 'Baby Nour' })
    expect(await within(baby).findByText('due in March')).toBeInTheDocument()
  })
})
