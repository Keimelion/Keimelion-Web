import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
  ListDetailParsed,
  ListItemDetailParsed,
  ListsListResponseParsed,
  OccasionTypeSummaryParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import type { AddCatalogItemInput, DuplicateListInput } from '@/data-access/lists/lists.api'
import { ApiError } from '@keimelion/sdk/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DEVICE_RESERVATIONS_KEY,
  parseDeviceReservations,
  saveDeviceReservation,
} from '@/lib/device-reservations'
import { notifyStorageSubscribers } from '@/lib/subscribe-to-storage'
import {
  buildCategory,
  buildListItem,
  buildPublicList,
  buildShopSource,
  buildSource,
  buildEditorList,
  LEA_ID,
  WEDDING_LIST_ID,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { renderWithIntl, renderWithQueryClient } from '@/test/test-utils'
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { GiftGrid } from './components/gift-grid'
import { InspirationListView } from './components/inspiration-list-view'
import { PublicListView } from './components/public-list-view'
import type { GiftCardMode } from './gift-card-view'
import {
  countShops,
  getCheapestPrice,
  getOccasionKickerId,
  getRemainingQuantity,
  getShopUrl,
  isAddedByHand,
  translateListKicker,
} from './public-list'
import type { PublicListItem } from './public-list'
import { countCategories, filterGifts, getBudget, GiftFilters } from './public-list-filters'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }))
const navigation = vi.hoisted(() => ({ search: '' }))
const session = vi.hoisted(() => ({ state: 'none' }))
const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<() => Promise<ListsListResponseParsed>>(),
  addCatalogItemToList: vi.fn<(input: AddCatalogItemInput) => Promise<ListItemDetailParsed>>(),
  duplicateList: vi.fn<(input: DuplicateListInput) => Promise<ListDetailParsed>>(),
}))
const notifications = vi.hoisted(() => ({ notifyError: vi.fn(), notifySuccess: vi.fn() }))
const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>() }))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/l/first-year-essentials',
  useSearchParams: () => new URLSearchParams(navigation.search),
}))
vi.mock('@/features/auth/hooks/use-session-state', () => ({
  useSessionState: () => session.state,
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/lib/notify', () => notifications)

const ITEM_ID = '9a9a9a9a-9a9a-4a9a-8a9a-9a9a9a9a9a9a'
const TEA_SET_ID = '10000000-0000-4000-8000-000000000001'
const CASSEROLE_ID = '10000000-0000-4000-8000-000000000002'
const LAMP_ID = '10000000-0000-4000-8000-000000000003'
const RESERVATION_ID = '30000000-0000-4000-8000-000000000001'
const OTHER_RESERVATION_ID = '30000000-0000-4000-8000-000000000002'
const RESERVATION_TOKEN = 'rsv_token_123'
const LIST_SLUG = 'lea-axel-wedding'
const KITCHEN = buildCategory('40000000-0000-4000-8000-000000000001', 'Kitchen')
const HOME = buildCategory('40000000-0000-4000-8000-000000000002', 'Home')
const TODAY = new Date(2026, 10, 27)
const WEDDING: OccasionTypeSummaryParsed = {
  id: WEDDING_TYPE_ID,
  slug: 'wedding',
  label: 'Wedding',
  emoji: null,
}

const TEA_SET = buildListItem({
  id: TEA_SET_ID,
  name: 'Stoneware tea set for six',
  creatorNote: 'for Sunday brunch',
  sources: [buildShopSource('64.00')],
  categories: [KITCHEN],
})
const CASSEROLE = buildListItem({
  id: CASSEROLE_ID,
  name: 'Cast-iron casserole, 24 cm',
  itemStatus: 'reserved',
  quantityReservedTotal: 1,
  sources: [buildSource('89.00')],
  categories: [KITCHEN],
})
const LAMP = buildListItem({
  id: LAMP_ID,
  name: 'Brass bedside lamp',
  quantityDesired: 6,
  quantityReservedTotal: 2,
  sources: [buildSource('120.00')],
  categories: [HOME],
})
const LIVE_MODE: GiftCardMode = {
  kind: 'live',
  reservedByMeIds: new Set(),
  justReservedIds: new Set(),
  onReserve: vi.fn(),
}

function renderGrid(items: PublicListItem[], mode: GiftCardMode): void {
  renderWithIntl(<GiftGrid items={items} paper="lilac" mode={mode} />)
}

function renderPublicList(items: PublicListItem[]): void {
  renderWithQueryClient(
    <PublicListView list={buildPublicList(items)} occasion={WEDDING} isSignedIn={false} />,
  )
}

function giftCard(name: string): HTMLElement {
  const card = screen.getByText(name, { selector: 'p' }).closest('li')
  if (card === null) throw new Error(`No gift card for ${name}`)
  return card
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(TODAY)
  localStorage.clear()
  navigation.search = ''
  session.state = 'none'
})

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
})

describe('getCheapestPrice', () => {
  it('picks the cheapest priced shop and skips shops without a price', () => {
    const listItem = buildListItem({
      id: ITEM_ID,
      name: 'Casserole',
      sources: [buildSource('95.00'), buildSource(null), buildSource('89.50')],
    })

    expect(getCheapestPrice(listItem)).toEqual({ amount: 89.5, currency: 'EUR' })
    expect(countShops(listItem)).toBe(3)
  })

  it('compares prices only within the currency of the first priced shop', () => {
    const listItem = buildListItem({
      id: ITEM_ID,
      name: 'Casserole',
      sources: [buildSource(null), buildSource('100', 'USD'), buildSource('95', 'GBP')],
    })

    expect(getCheapestPrice(listItem)).toEqual({ amount: 100, currency: 'USD' })
  })

  it('returns null when no shop has a price', () => {
    const listItem = buildListItem({ id: ITEM_ID, name: 'Trip', sources: [buildSource(null)] })

    expect(getCheapestPrice(listItem)).toBeNull()
  })
})

describe('isAddedByHand', () => {
  it('is true for an item without any shop', () => {
    expect(isAddedByHand(buildListItem({ id: ITEM_ID, name: 'Trip' }))).toBe(true)
    expect(
      isAddedByHand(buildListItem({ id: ITEM_ID, name: 'Lamp', sources: [buildSource('64')] })),
    ).toBe(false)
  })
})

describe('getOccasionKickerId', () => {
  it('maps known occasions and falls back on the generic kicker', () => {
    expect(getOccasionKickerId('wedding')).toBe('public_list.header.kicker_wedding')
    expect(getOccasionKickerId('retirement')).toBe('public_list.header.kicker_other')
    expect(getOccasionKickerId(null)).toBe('public_list.header.kicker_other')
  })
})

describe('translateListKicker', () => {
  const t = createEnglishServerTranslate()

  it('names an inspiration list as such, with its occasion when it has one', () => {
    expect(translateListKicker({ isInspiration: true, occasion: WEDDING }, t)).toBe(
      'inspiration · Wedding',
    )
    expect(translateListKicker({ isInspiration: true, occasion: null }, t)).toBe(
      'an inspiration list',
    )
    expect(translateListKicker({ isInspiration: false, occasion: WEDDING }, t)).toBe(
      "we're getting married!",
    )
  })
})

describe('getRemainingQuantity', () => {
  it('counts what is still free and drops to zero once the gift is reserved', () => {
    expect(getRemainingQuantity(LAMP)).toBe(4)
    expect(getRemainingQuantity(CASSEROLE)).toBe(0)
  })
})

describe('getShopUrl', () => {
  it('goes through the click route of the cheapest shop with a link, never the raw URL', () => {
    const cheapShop = buildShopSource('60.00')
    const listItem = buildListItem({
      id: ITEM_ID,
      name: 'Tea set',
      sources: [buildSource('10.00'), buildShopSource('64.00'), cheapShop],
    })

    const shopUrl = getShopUrl(listItem)

    expect(shopUrl).toBe(`/v1/public/item-sources/${cheapShop.id}/click`)
    expect(shopUrl).not.toContain('shop.example')
  })

  it('is null when no shop has a link', () => {
    expect(getShopUrl(CASSEROLE)).toBeNull()
  })
})

describe('gift filters', () => {
  const items = [TEA_SET, CASSEROLE, LAMP]
  const budget = getBudget(items)

  it('keeps the gifts that are still available, in the owner order', () => {
    expect(filterGifts(items, GiftFilters.AVAILABLE, budget)).toEqual([TEA_SET, LAMP])
  })

  it('keeps the gifts under 50 in the list currency', () => {
    const cheapPlant = buildListItem({ id: ITEM_ID, name: 'Plant', sources: [buildSource('39')] })
    const dollarMug = buildListItem({
      id: ITEM_ID,
      name: 'Mug',
      sources: [buildSource('12', 'USD')],
    })

    expect(budget).toEqual({ limit: 50, currency: 'EUR' })
    expect(
      filterGifts([...items, cheapPlant, dollarMug], GiftFilters.UNDER_BUDGET, budget),
    ).toEqual([cheapPlant])
  })

  it('counts categories, the most used first, and filters on them', () => {
    const categories = countCategories(items)

    expect(categories.map(({ name, count }) => ({ name, count }))).toEqual([
      { name: 'Kitchen', count: 2 },
      { name: 'Home', count: 1 },
    ])
    expect(filterGifts(items, categories[1]?.filter ?? '', budget)).toEqual([LAMP])
  })
})

describe('device reservations', () => {
  it('keeps the valid reservations, keyed by reservation id, and ignores anything else', () => {
    const valid = { listSlug: LIST_SLUG, listItemId: TEA_SET_ID, token: 'abc' }

    expect(
      parseDeviceReservations(
        JSON.stringify({ [RESERVATION_ID]: valid, other: { token: 'x' }, broken: 42 }),
      ),
    ).toEqual([{ reservationId: RESERVATION_ID, ...valid }])
    expect(parseDeviceReservations('not json')).toEqual([])
    expect(parseDeviceReservations(JSON.stringify([valid]))).toEqual([])
    expect(parseDeviceReservations(null)).toEqual([])
  })

  it('adds a reservation next to the ones already kept on this device', () => {
    const first = {
      reservationId: RESERVATION_ID,
      listSlug: LIST_SLUG,
      listItemId: TEA_SET_ID,
      token: 'a',
    }
    const second = {
      reservationId: OTHER_RESERVATION_ID,
      listSlug: LIST_SLUG,
      listItemId: LAMP_ID,
      token: 'b',
    }

    saveDeviceReservation(first)
    saveDeviceReservation(second)

    expect(parseDeviceReservations(localStorage.getItem(DEVICE_RESERVATIONS_KEY))).toEqual([
      first,
      second,
    ])
  })
})

describe('GiftCard', () => {
  it('shows a free gift with its name, note, price, shop link and a Reserve button', () => {
    renderGrid([TEA_SET], LIVE_MODE)

    const card = giftCard('Stoneware tea set for six')
    expect(within(card).getByText('“for Sunday brunch”')).toBeInTheDocument()
    expect(within(card).getByText(/from €64/)).toBeInTheDocument()
    expect(within(card).getByRole('button', { name: /^Reserve/ })).toBeEnabled()
    const shopLink = within(card).getByRole('link', { name: /^Shop/ })
    expect(shopLink).toHaveAttribute(
      'href',
      `/v1/public/item-sources/${TEA_SET.item.sources[0]?.id ?? ''}/click`,
    )
    expect(shopLink).toHaveAttribute('rel', 'sponsored noopener noreferrer')
    expect(shopLink).toHaveAttribute('target', '_blank')
  })

  it('shows a reserved gift as already reserved, without who reserved it', () => {
    renderGrid([CASSEROLE], LIVE_MODE)

    const card = giftCard('Cast-iron casserole, 24 cm')
    expect(within(card).getByText('Already reserved')).toBeInTheDocument()
    expect(within(card).queryByRole('button', { name: /^Reserve/ })).not.toBeInTheDocument()
    expect(card).toHaveClass('opacity-(--reserved-opacity)')
  })

  it('fills the little tags of a gift wanted several times and keeps Reserve open', () => {
    renderGrid([LAMP], LIVE_MODE)

    const card = giftCard('Brass bedside lamp')
    expect(within(card).getByRole('img', { name: '2 of 6 given' })).toBeInTheDocument()
    expect(within(card).getByText('4 left')).toBeInTheDocument()
    expect(within(card).getByText(/6 wanted/)).toBeInTheDocument()
    expect(within(card).getByRole('button', { name: /^Reserve/ })).toBeEnabled()
  })

  it('hands the gift over when Reserve is pressed', async () => {
    const onReserve = vi.fn()
    renderGrid([TEA_SET], { ...LIVE_MODE, onReserve })

    await userEvent.click(screen.getByRole('button', { name: /^Reserve/ }))

    expect(onReserve).toHaveBeenCalledWith(TEA_SET)
  })

  it('tells the visitor they reserved the gift', () => {
    renderGrid([CASSEROLE], { ...LIVE_MODE, reservedByMeIds: new Set([CASSEROLE_ID]) })

    const card = giftCard('Cast-iron casserole, 24 cm')
    expect(within(card).getByText('You reserved this')).toBeInTheDocument()
    expect(within(card).queryByText('Already reserved')).not.toBeInTheDocument()
    expect(within(card).queryByRole('button', { name: /^Reserve/ })).not.toBeInTheDocument()
  })

  it('previews every gift as available, with Reserve inactive and no shop link', () => {
    renderGrid([TEA_SET, CASSEROLE, LAMP], { kind: 'preview' })

    const reserveButtons = screen.getAllByRole('button', { name: /^Reserve/ })
    expect(reserveButtons).toHaveLength(3)
    reserveButtons.forEach((button) => {
      expect(button).toBeDisabled()
    })
    expect(screen.queryByText('Already reserved')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Shop/ })).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: '0 of 6 given' })).toBeInTheDocument()
  })
})

describe('PublicListView', () => {
  it('shows the occasion kicker, the title, the countdown, the date and the progress', () => {
    renderPublicList([TEA_SET, CASSEROLE, LAMP])

    expect(screen.getByText("we're getting married!")).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: "Léa & Axel's wedding" })).toBeVisible()
    expect(screen.getByText('199 days to go')).toBeInTheDocument()
    expect(screen.getByText('Mon')).toBeInTheDocument()
    expect(screen.getByText('June 14')).toBeInTheDocument()
    expect(screen.getByText(/June 14, 2027\./)).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Gifts reserved' })).toHaveAttribute(
      'aria-valuetext',
      '1 of 3 reserved',
    )
  })

  it('filters the gifts client-side from chips with counts', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderPublicList([TEA_SET, CASSEROLE, LAMP])
    const [filters] = screen.getAllByRole('radiogroup', { name: 'Filter the gifts' })
    if (filters === undefined) throw new Error('No filters')

    expect(within(filters).getByRole('radio', { name: 'All 3' })).toBeChecked()
    expect(within(filters).getByRole('radio', { name: 'Available 2' })).toBeInTheDocument()
    expect(within(filters).getByRole('radio', { name: 'Under €50 0' })).toBeInTheDocument()
    expect(within(filters).getByRole('radio', { name: 'Kitchen 2' })).toBeInTheDocument()

    await user.click(within(filters).getByRole('radio', { name: 'Available 2' }))

    const gifts = screen.getByRole('list', { name: 'Gifts' })
    expect(within(gifts).getAllByRole('listitem')).toHaveLength(2)
    expect(within(gifts).queryByText('Cast-iron casserole, 24 cm')).not.toBeInTheDocument()

    await user.click(within(filters).getByRole('radio', { name: 'Under €50 0' }))

    expect(screen.getByText('Nothing here for now')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'See all the gifts' }))
    expect(
      within(screen.getByRole('list', { name: 'Gifts' })).getAllByRole('listitem'),
    ).toHaveLength(3)
  })

  it('reads the reservations this device holds', async () => {
    renderPublicList([TEA_SET, CASSEROLE])
    expect(screen.queryByText('You reserved this')).not.toBeInTheDocument()

    act(() => {
      localStorage.setItem(
        DEVICE_RESERVATIONS_KEY,
        JSON.stringify({
          [RESERVATION_ID]: {
            listSlug: LIST_SLUG,
            listItemId: CASSEROLE_ID,
            token: RESERVATION_TOKEN,
          },
        }),
      )
      notifyStorageSubscribers()
    })

    expect(await screen.findByText('You reserved this')).toBeInTheDocument()
  })

  it('shows an empty state when the list has no gift yet', () => {
    renderPublicList([])

    expect(screen.getByRole('heading', { name: 'No gifts yet' })).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
  })
})

describe('InspirationListView', () => {
  const INSPIRATION_SLUG = 'first-year-essentials'
  const CATALOG_ITEM_ID = '50000000-0000-4000-8000-000000000009'
  const STROLLER = {
    ...buildListItem({
      id: ITEM_ID,
      name: 'Convertible stroller',
      quantityDesired: 2,
      creatorNote: 'our favourite',
      sources: [buildShopSource('349.00')],
    }),
    itemId: CATALOG_ITEM_ID,
    customName: 'Convertible stroller',
    customUrl: 'https://shop.example/stroller',
  }

  const ADD_STROLLER = /^Add ?Convertible stroller$/
  const COPY_ID = 'f6f6f6f6-f6f6-4f6f-8f6f-f6f6f6f6f6f6'

  function useAsStartButton(): HTMLElement {
    const [button] = screen.getAllByRole('button', { name: 'Use as a start' })
    if (button === undefined) throw new Error('Use as a start is missing')
    return button
  }

  beforeEach(() => {
    mockDesktopViewport(false)
  })

  function renderInspirationList(): void {
    renderWithQueryClient(
      <InspirationListView
        list={{
          ...buildPublicList([STROLLER, TEA_SET]),
          slug: INSPIRATION_SLUG,
          title: 'The first-year essentials',
          isInspiration: true,
        }}
        occasion={WEDDING}
      />,
    )
  }

  it('shows the example with Add buttons, without Reserve, progress or availability', () => {
    renderInspirationList()

    expect(screen.getByRole('heading', { level: 1, name: 'The first-year essentials' }))
    expect(screen.getByText('inspiration · Wedding')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Reserve/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: /^Available/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /given/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: ADD_STROLLER })).toBeInTheDocument()
    expect(screen.getAllByText('Like it? Start yours from it.')).not.toHaveLength(0)
    expect(screen.getAllByRole('button', { name: 'Use as a start' })).not.toHaveLength(0)
  })

  it('opens the sign-up gate for a visitor and brings them back to the gift', async () => {
    renderInspirationList()

    await userEvent.click(screen.getByRole('button', { name: ADD_STROLLER }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
      'href',
      `/auth/signup?next=%2Fl%2F${INSPIRATION_SLUG}%3Fadd%3D${ITEM_ID}`,
    )
  })

  it('adds a copy of the gift to a list of the signed-in user', async () => {
    session.state = 'active'
    usersApi.fetchCurrentUser.mockResolvedValue({ id: LEA_ID, username: 'Léa' } as UserDetailParsed)
    listsApi.fetchLists.mockResolvedValue({
      items: [buildEditorList()],
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
    })
    listsApi.addCatalogItemToList.mockResolvedValue({} as ListItemDetailParsed)
    renderInspirationList()

    await userEvent.click(screen.getByRole('button', { name: ADD_STROLLER }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(
      await within(dialog).findByRole('button', { name: "Add to Léa & Axel's wedding" }),
    )

    await waitFor(() => {
      expect(listsApi.addCatalogItemToList).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        item: {
          itemId: CATALOG_ITEM_ID,
          customName: 'Convertible stroller',
          customUrl: 'https://shop.example/stroller',
          quantityDesired: 1,
        },
      })
    })
  })

  it('opens the sign-up gate for a visitor who wants to start from the example, and brings them back', async () => {
    renderInspirationList()

    await userEvent.click(useAsStartButton())

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Create your free account to start your list from this one'))
    expect(within(dialog).getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
      'href',
      `/auth/signup?next=%2Fl%2F${INSPIRATION_SLUG}%3Fstart%3D${WEDDING_LIST_ID}`,
    )
    expect(listsApi.duplicateList).not.toHaveBeenCalled()
  })

  it('duplicates the example for a signed-in user, then opens the copy in the editor', async () => {
    session.state = 'active'
    listsApi.duplicateList.mockResolvedValue(buildEditorList({ id: COPY_ID }))
    renderInspirationList()

    await userEvent.click(useAsStartButton())

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith(`/lists/${COPY_ID}?created=${COPY_ID}`)
    })
    expect(listsApi.duplicateList).toHaveBeenCalledWith({ listId: WEDDING_LIST_ID, title: null })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('offers to start from the example again after signing in', async () => {
    session.state = 'active'
    navigation.search = `start=${WEDDING_LIST_ID}`
    listsApi.duplicateList.mockResolvedValue(buildEditorList({ id: COPY_ID }))
    renderInspirationList()

    const dialog = await screen.findByRole('dialog', { name: 'Start your list from this one?' })
    expect(router.replace).toHaveBeenCalledWith('/l/first-year-essentials', { scroll: false })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Use as a start' }))

    await waitFor(() => {
      expect(router.push).toHaveBeenCalledWith(`/lists/${COPY_ID}?created=${COPY_ID}`)
    })
  })

  it('does not reopen the sign-up gate for a visitor who comes back without signing in', () => {
    navigation.search = `start=${WEDDING_LIST_ID}`
    renderInspirationList()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('says why the example could not be copied', async () => {
    session.state = 'active'
    listsApi.duplicateList.mockRejectedValue(
      new ApiError({ status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'slow', metadata: {} }),
    )
    renderInspirationList()

    await userEvent.click(useAsStartButton())

    await waitFor(() => {
      expect(notifications.notifyError).toHaveBeenCalledWith({
        title: "We couldn't copy this list",
        description: "You've made several copies in a row. Wait a minute, then try again.",
      })
    })
    expect(router.push).not.toHaveBeenCalled()
  })

  it('reopens the add sheet on the gift named in the URL after signing up', async () => {
    session.state = 'email_not_verified'
    navigation.search = `add=${ITEM_ID}`
    renderInspirationList()

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Convertible stroller')).toBeInTheDocument()
    expect(router.replace).toHaveBeenCalledWith('/l/first-year-essentials', { scroll: false })
  })
})
