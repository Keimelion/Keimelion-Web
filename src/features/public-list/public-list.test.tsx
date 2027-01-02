import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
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
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { renderWithIntl, renderWithQueryClient } from '@/test/test-utils'
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { GiftGrid } from './components/gift-grid'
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
import {
  countCategories,
  filterGifts,
  getBudget,
  getFilterChoices,
  GiftFilters,
  GiftSorts,
  sortGifts,
} from './public-list-filters'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }))
const navigation = vi.hoisted(() => ({ search: '' }))
const session = vi.hoisted(() => ({ state: 'none' }))

const reservationsApi = vi.hoisted(() => ({ cancelReservation: vi.fn() }))

vi.mock('@/data-access/reservations/reservations.api', () => reservationsApi)
vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/l/first-year-essentials',
  useSearchParams: () => new URLSearchParams(navigation.search),
}))
vi.mock('@/features/auth/hooks/use-session-state', () => ({
  useSessionState: () => session.state,
}))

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
const PLANT = buildListItem({
  id: '10000000-0000-4000-8000-000000000004',
  name: 'Monstera deliciosa',
  sources: [buildSource('39.00')],
})
const TRIP = buildListItem({
  id: '10000000-0000-4000-8000-000000000005',
  name: 'Weekend away',
})
const LIVE_MODE: GiftCardMode = {
  reservedByMeIds: new Set(),
  justReservedIds: new Set(),
  onReserve: vi.fn(),
  unwrappingId: null,
  releasedId: null,
  onUnwrapped: vi.fn(),
  onCancel: vi.fn(),
}

function renderGrid(items: PublicListItem[], mode: GiftCardMode): void {
  renderWithIntl(<GiftGrid items={items} paper="lilac" mode={mode} />)
}

interface WeddingViewProps {
  items: PublicListItem[]
}

function WeddingView({ items }: WeddingViewProps): React.JSX.Element {
  return <PublicListView list={buildPublicList(items)} occasion={WEDDING} isSignedIn={false} />
}

function renderPublicList(items: PublicListItem[]): void {
  renderWithQueryClient(<WeddingView items={items} />)
}

function giftCard(name: string): HTMLElement {
  const card = screen.getByText(name, { selector: 'p' }).closest('li')
  if (card === null) throw new Error(`No gift card for ${name}`)
  return card
}

function shownGiftNames(): (string | undefined)[] {
  return within(screen.getByRole('list', { name: 'Gifts' }))
    .getAllByRole('listitem')
    .filter((card) => !card.hasAttribute('inert'))
    .map((card) => card.querySelector('p')?.textContent)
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

  it('keeps the gifts at 50 or more, leaving out those without a comparable price', () => {
    const atTheLimit = buildListItem({ id: ITEM_ID, name: 'Vase', sources: [buildSource('50')] })
    const trip = buildListItem({ id: ITEM_ID, name: 'Trip' })
    const dollarBike = buildListItem({
      id: ITEM_ID,
      name: 'Bike',
      sources: [buildSource('900', 'USD')],
    })

    expect(
      filterGifts([TEA_SET, atTheLimit, trip, dollarBike], GiftFilters.FROM_BUDGET, budget),
    ).toEqual([TEA_SET, atTheLimit])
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

describe('getFilterChoices', () => {
  it('offers only the price filters that match a gift', () => {
    const items = [TEA_SET, CASSEROLE, LAMP]

    expect(getFilterChoices([...items, PLANT], getBudget(items))).toEqual(
      Object.values(GiftFilters),
    )
    expect(getFilterChoices([...items, TRIP], getBudget(items))).toEqual([
      GiftFilters.ALL,
      GiftFilters.AVAILABLE,
      GiftFilters.FROM_BUDGET,
    ])
  })

  it('offers no filter on a list of three gifts or fewer', () => {
    const items = [TEA_SET, CASSEROLE, PLANT]

    expect(getFilterChoices(items, getBudget(items))).toEqual([])
  })
})

describe('sortGifts', () => {
  const trip = buildListItem({ id: ITEM_ID, name: 'Trip' })
  const items = [trip, CASSEROLE, LAMP, TEA_SET]
  const budget = getBudget(items)
  const NONE_LAST: ReadonlySet<string> = new Set()

  it('keeps the order of the list by default', () => {
    expect(sortGifts({ items, sort: GiftSorts.LIST_ORDER, budget, lastIds: NONE_LAST })).toEqual(
      items,
    )
  })

  it('moves the given gifts to the end of the list order only', () => {
    const lastIds = new Set([CASSEROLE_ID])

    expect(sortGifts({ items, sort: GiftSorts.LIST_ORDER, budget, lastIds })).toEqual([
      trip,
      LAMP,
      TEA_SET,
      CASSEROLE,
    ])
    expect(sortGifts({ items, sort: GiftSorts.PRICE_ASCENDING, budget, lastIds })).toEqual([
      TEA_SET,
      CASSEROLE,
      LAMP,
      trip,
    ])
  })

  it('sorts by price both ways, the gifts without a price always last', () => {
    expect(
      sortGifts({ items, sort: GiftSorts.PRICE_ASCENDING, budget, lastIds: NONE_LAST }),
    ).toEqual([TEA_SET, CASSEROLE, LAMP, trip])
    expect(
      sortGifts({ items, sort: GiftSorts.PRICE_DESCENDING, budget, lastIds: NONE_LAST }),
    ).toEqual([LAMP, CASSEROLE, TEA_SET, trip])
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
    expect(within(card).getByText('for Sunday brunch')).toBeInTheDocument()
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
  })

  it('fills the little tags of a gift wanted several times and keeps Reserve open', () => {
    renderGrid([LAMP], LIVE_MODE)

    const card = giftCard('Brass bedside lamp')
    expect(within(card).getByRole('img', { name: '2 of 6 given' })).toBeInTheDocument()
    expect(within(card).getByText('2 of 6', { exact: true })).toBeInTheDocument()
    expect(within(card).getByText(/from €120 each/)).toBeInTheDocument()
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
    expect(within(card).getByText("You're giving this")).toBeInTheDocument()
    expect(within(card).queryByText('Already reserved')).not.toBeInTheDocument()
    expect(within(card).queryByRole('button', { name: /^Reserve/ })).not.toBeInTheDocument()
  })
})

describe('cancelling from the list', () => {
  it('cancels the reservation of this device after a confirmation', async () => {
    saveDeviceReservation({
      reservationId: RESERVATION_ID,
      listSlug: LIST_SLUG,
      listItemId: CASSEROLE_ID,
      token: RESERVATION_TOKEN,
    })
    reservationsApi.cancelReservation.mockResolvedValue(undefined)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderPublicList([TEA_SET, CASSEROLE])

    await user.click(screen.getByRole('button', { name: 'Cancel Cast-iron casserole, 24 cm' }))
    expect(reservationsApi.cancelReservation).not.toHaveBeenCalled()
    const confirm = await screen.findByRole('alertdialog')
    const [confirmButton] = within(confirm).getAllByRole('button', { name: /cancel/i })
    if (confirmButton === undefined) throw new Error('No confirm button')
    await user.click(confirmButton)

    await waitFor(() => {
      expect(reservationsApi.cancelReservation).toHaveBeenCalledWith(
        RESERVATION_ID,
        RESERVATION_TOKEN,
      )
    })
    await waitFor(() => {
      expect(router.refresh).toHaveBeenCalled()
    })
    const card = giftCard('Cast-iron casserole, 24 cm')
    expect(within(card).queryByText("You're giving this")).not.toBeInTheDocument()
    expect(within(card).getByRole('button', { name: /^Reserve/ })).toBeInTheDocument()
    expect(card.querySelector('[data-mode="unwrap"]')).toBeInTheDocument()
  })
})

describe('PublicListView', () => {
  it('shows the occasion kicker, the title, the owner, the countdown, the date and the progress', () => {
    renderPublicList([TEA_SET, CASSEROLE, LAMP])

    expect(screen.getByText('Wedding · June 14, 2027')).toBeInTheDocument()
    expect(screen.getByText("we're getting married!")).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: "Léa & Axel's wedding" })).toBeVisible()
    const about = within(screen.getByRole('complementary', { name: 'About this list' }))
    expect(about.getByText('a list by Léa')).toBeInTheDocument()
    expect(about.getByText('199 days to go')).toBeInTheDocument()
    expect(about.getByText('Wedding · Monday, June 14')).toBeInTheDocument()
    expect(about.getByRole('progressbar', { name: 'Gifts reserved' })).toHaveAttribute(
      'aria-valuetext',
      '1 of 3 gifts reserved',
    )
  })

  it('filters the gifts from the coloured pills', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderPublicList([TEA_SET, CASSEROLE, LAMP, PLANT])
    const filters = within(screen.getByRole('group', { name: 'Filter the gifts' }))
    const selectedFilter = (): string | null =>
      filters.getByRole('button', { pressed: true }).textContent

    expect(filters.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      'All',
      'Available',
      'Under €50',
      '€50 and up',
    ])
    expect(selectedFilter()).toBe('All')

    await user.click(filters.getByRole('button', { name: 'Available' }))
    expect(selectedFilter()).toBe('Available')
    expect(shownGiftNames()).toEqual([
      'Stoneware tea set for six',
      'Brass bedside lamp',
      'Monstera deliciosa',
    ])

    await user.click(filters.getByRole('button', { name: 'Under €50' }))
    expect(shownGiftNames()).toEqual(['Monstera deliciosa'])
  })

  it('offers to see every gift again when none is available', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderPublicList(
      [TEA_SET, CASSEROLE, LAMP, PLANT].map((gift) => ({ ...gift, itemStatus: 'reserved' })),
    )

    await user.click(screen.getByRole('button', { name: 'Available' }))
    expect(screen.getByText('Nothing here for now')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'See all the gifts' }))
    expect(shownGiftNames()).toHaveLength(4)
  })

  it('leaves the bar out on a short list', () => {
    renderPublicList([TEA_SET, CASSEROLE, LAMP])

    expect(screen.queryByRole('group', { name: 'Filter the gifts' })).not.toBeInTheDocument()
    expect(shownGiftNames()).toHaveLength(3)
  })

  it('shows the gifts reserved before the visit last, without moving one reserved during it', () => {
    const { rerender } = renderWithQueryClient(<WeddingView items={[TEA_SET, CASSEROLE, LAMP]} />)
    const order = ['Stoneware tea set for six', 'Brass bedside lamp', 'Cast-iron casserole, 24 cm']
    expect(shownGiftNames()).toEqual(order)

    rerender(<WeddingView items={[{ ...TEA_SET, itemStatus: 'reserved' }, CASSEROLE, LAMP]} />)

    expect(shownGiftNames()).toEqual(order)
  })

  it('sorts the gifts by price and keeps the sort when the filter changes', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
    renderPublicList([TEA_SET, LAMP, CASSEROLE, PLANT])

    await user.click(screen.getByRole('combobox', { name: 'Sort' }))
    await user.click(await screen.findByRole('option', { name: 'Price: high to low' }))
    expect(shownGiftNames()).toEqual([
      'Brass bedside lamp',
      'Cast-iron casserole, 24 cm',
      'Stoneware tea set for six',
      'Monstera deliciosa',
    ])

    await user.click(screen.getByRole('button', { name: 'Available' }))
    expect(shownGiftNames()).toEqual([
      'Brass bedside lamp',
      'Stoneware tea set for six',
      'Monstera deliciosa',
    ])
  })

  it('reads the reservations this device holds', async () => {
    renderPublicList([TEA_SET, CASSEROLE])
    expect(screen.queryByText("You're giving this")).not.toBeInTheDocument()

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

    expect(await screen.findByText("You're giving this")).toBeInTheDocument()
  })

  it('shows an empty state when the list has no gift yet', () => {
    renderPublicList([])

    expect(screen.getByRole('heading', { name: 'No gifts yet' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Filter the gifts' })).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Sort' })).not.toBeInTheDocument()
  })
})
