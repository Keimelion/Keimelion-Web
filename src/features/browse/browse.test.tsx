import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import type {
  CategoryTreeNodeParsed,
  ItemsListQueryInput,
  ItemsListResponseParsed,
  ListDetailParsed,
  ListItemDetailParsed,
  ListsCreateRequestInput,
  ListsGetItemsResponseParsed,
  ListsListQueryInput,
  ListsListResponseParsed,
  OccasionTypesListResponseParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import { MAX_ITEM_SEARCH_QUERY_LENGTH } from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AddCatalogItemInput } from '@/data-access/lists/lists.api'
import type { NotifyInput } from '@/lib/notify'
import type { MyList } from '@/features/lists/my-lists'
import { readLastUsedListId, rememberLastUsedList } from '@/features/lists/last-used-list'
import {
  buildEditorItems,
  buildEditorList,
  buildListItem,
  buildPerson,
  FIXTURE_DATE,
  LEA_ID,
  WEDDING_LIST_ID,
  WEDDING_TYPE_ID,
} from '@/test/list-fixtures'
import { saveStoredUser } from '@/data-access/_shared/auth-storage'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { buildBrowseSearch, listShopOffers, resolvePreselectedListId } from './browse'
import type { CatalogItem, CatalogTag } from './browse'
import {
  parseAddItemIdParam,
  parseCategoryParam,
  parseSearchQueryParam,
  parseTagParam,
} from './browse.input-schemas'
import { MyListsLibraryLoader } from '@/features/lists/components/my-lists-library-loader'
import { BrowseCatalog } from './components/browse-catalog'

type ApiCatalogItem = ItemsListResponseParsed['items'][number]

const listItemsApi = vi.hoisted(() => ({
  updateListItemQuantity:
    vi.fn<(listItemId: string, quantityDesired: number) => Promise<ListItemDetailParsed>>(),
}))
vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }))
const navigation = vi.hoisted(() => ({ search: '' }))
const session = vi.hoisted(() => ({ state: 'none' }))
const notify = vi.hoisted(() => ({
  notifySuccess: vi.fn<(input: NotifyInput) => void>(),
  notifyError: vi.fn<(input: NotifyInput) => void>(),
}))
const itemsApi = vi.hoisted(() => ({
  fetchCatalogItems: vi.fn<(query: ItemsListQueryInput) => Promise<ItemsListResponseParsed>>(),
  fetchCatalogItem: vi.fn<(itemId: string) => Promise<CatalogItem>>(),
  fetchCatalogTags: vi.fn<() => Promise<CatalogTag[]>>(),
}))
const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<(query: ListsListQueryInput) => Promise<ListsListResponseParsed>>(),
  fetchListItems: vi.fn<(listId: string) => Promise<ListsGetItemsResponseParsed>>(),
  createList: vi.fn<(input: ListsCreateRequestInput) => Promise<ListDetailParsed>>(),
  addCatalogItemToList: vi.fn<(input: AddCatalogItemInput) => Promise<ListItemDetailParsed>>(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const categoriesApi = vi.hoisted(() => ({
  fetchCategories: vi.fn<() => Promise<CategoryTreeNodeParsed[]>>(),
}))
const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>() }))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/browse',
  useSearchParams: () => new URLSearchParams(navigation.search),
}))
vi.mock('@/features/auth/hooks/use-session-state', () => ({
  useSessionState: () => session.state,
}))
vi.mock('@/lib/notify', () => notify)
vi.mock('@/data-access/items/items.api', () => itemsApi)
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/data-access/categories/categories.api', () => categoriesApi)
vi.mock('@/data-access/list-items/list-items.api', () => listItemsApi)

const HEADPHONES_ID = '7a7a7a7a-7a7a-4a7a-8a7a-7a7a7a7a7a7a'
const CANDLES_ID = '8b8b8b8b-8b8b-4b8b-8b8b-8b8b8b8b8b8b'
const EXISTING_LIST_ITEM_ID = 'c7c7c7c7-c7c7-4c7c-8c7c-c7c7c7c7c7c7'
const PARTY_LIST_ID = 'e5e5e5e5-e5e5-4e5e-8e5e-e5e5e5e5e5e5'
const SHARED_LIST_ID = 'f6f6f6f6-f6f6-4f6f-8f6f-f6f6f6f6f6f6'
const VIEWED_LIST_ID = 'a4a4a4a4-a4a4-4a4a-8a4a-a4a4a4a4a4a4'
const NEW_LIST_ID = 'b3b3b3b3-b3b3-4b3b-8b3b-b3b3b3b3b3b3'
const SAM_ID = '0d9e8f7a-6b5c-4d3e-8f2a-1b0c9d8e7f6a'
const HEADPHONES_NAME = 'Wireless headphones'

function buildSource(
  id: string,
  shopName: string | null,
  price: string | null,
): CatalogItem['sources'][number] {
  return {
    id,
    itemId: HEADPHONES_ID,
    shopId: shopName === null ? null : `${id.slice(0, -1)}0`,
    shop:
      shopName === null
        ? null
        : {
            id: `${id.slice(0, -1)}0`,
            slug: shopName.toLowerCase(),
            name: shopName,
            domain: null,
            logoUrl: null,
            isAffiliated: false,
          },
    sourceUrl: 'https://www.sonora-audio.example/headphones',
    price,
    currency: 'EUR',
    createdAt: FIXTURE_DATE,
    updatedAt: FIXTURE_DATE,
  }
}

const MUSIC_TAG: CatalogTag = {
  id: '2c2c2c2c-2c2c-4c2c-8c2c-2c2c2c2c2c2c',
  name: 'music',
  slug: 'music',
}
const COSY_TAG: CatalogTag = {
  id: '2c2c2c2c-2c2c-4c2c-8c2c-2c2c2c2c2c2d',
  name: 'cosy',
  slug: 'cosy',
}

const HEADPHONES: ApiCatalogItem = {
  id: HEADPHONES_ID,
  name: HEADPHONES_NAME,
  description: 'Over-ear, 30 hours of battery, folds flat.',
  gtin: null,
  imageId: null,
  image: null,
  createdByUserId: null,
  createdAt: FIXTURE_DATE,
  updatedAt: FIXTURE_DATE,
  sources: [
    buildSource('1a1a1a1a-1a1a-4a1a-8a1a-1a1a1a1a1a11', 'Sonora Audio', '149.00'),
    buildSource('1a1a1a1a-1a1a-4a1a-8a1a-1a1a1a1a1a12', 'Hi-Fi Corner', '155.00'),
  ],
  categories: [],
  tags: [MUSIC_TAG],
  inMyListIds: [],
  trendingScore: 0,
}

const CANDLES: ApiCatalogItem = {
  ...HEADPHONES,
  id: CANDLES_ID,
  name: 'Beeswax candles, set of 3',
  description: null,
  sources: [],
  tags: [],
}

const LEA: UserDetailParsed = {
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
  defaultCurrency: 'EUR',
  emailPreferences: { news: false, giftReserved: true },
  locale: 'en' as const,
  emailVerifiedAt: FIXTURE_DATE,
  emailVerificationDeadlineAt: null,
  lastActiveAt: null,
  createdAt: FIXTURE_DATE,
  updatedAt: FIXTURE_DATE,
}

const WEDDING_LIST: MyList = buildEditorList()
const PARTY_LIST: MyList = buildEditorList({
  id: PARTY_LIST_ID,
  title: 'Ben turns 6',
  slug: 'ben-turns-6',
})
function membership(role: 'editor' | 'viewer'): MyList['collaborators'][number] {
  return {
    inviteId: null,
    user: buildPerson(LEA_ID, 'Léa'),
    invitedEmail: null,
    status: 'accepted',
    role,
    expiresAt: null,
  }
}

const SHARED_LIST: MyList = buildEditorList({
  id: SHARED_LIST_ID,
  title: 'Baby Nour',
  slug: 'baby-nour',
  owner: buildPerson(SAM_ID, 'Sam'),
  collaborators: [membership('editor')],
})
const VIEWED_LIST: MyList = buildEditorList({
  id: VIEWED_LIST_ID,
  title: "Sam's housewarming",
  slug: 'sams-housewarming',
  owner: buildPerson(SAM_ID, 'Sam'),
  collaborators: [membership('viewer')],
})

const KITCHEN_CATEGORY: CategoryTreeNodeParsed = {
  id: '40000000-0000-4000-8000-000000000001',
  parentId: null,
  name: 'Kitchen',
  slug: 'kitchen',
  depth: 0,
  children: [
    {
      id: '40000000-0000-4000-8000-000000000002',
      parentId: '40000000-0000-4000-8000-000000000001',
      name: 'Cookware',
      slug: 'cookware',
      depth: 1,
      children: [],
    },
  ],
}
const OUTDOORS_CATEGORY: CategoryTreeNodeParsed = {
  id: '40000000-0000-4000-8000-000000000003',
  parentId: null,
  name: 'Outdoors',
  slug: 'outdoors',
  depth: 0,
  children: [],
}

function renderBrowse(): void {
  renderWithQueryClient(
    <>
      <MyListsLibraryLoader />
      <BrowseCatalog heading={<h1>Browse</h1>} examples={null} />
    </>,
  )
}

function catalogPage(items: ApiCatalogItem[], totalPages = 1): ItemsListResponseParsed {
  return { items, pagination: { page: 1, limit: 12, total: items.length, totalPages } }
}

function stubIntersectionObserver(): () => void {
  const callbacks: IntersectionObserverCallback[] = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: IntersectionObserverCallback) {
        callbacks.push(callback)
      }
      observe = vi.fn()
      disconnect = vi.fn()
    },
  )
  return () => {
    const entry = { isIntersecting: true } as IntersectionObserverEntry
    act(() => {
      callbacks.at(-1)?.([entry], {} as IntersectionObserver)
    })
  }
}

function listsPage(items: MyList[]): ListsListResponseParsed {
  return { items, pagination: { page: 1, limit: 20, total: items.length, totalPages: 1 } }
}

function addedListItem(): ListItemDetailParsed {
  return buildListItem({ id: EXISTING_LIST_ITEM_ID, name: HEADPHONES_NAME })
}

function holdHeadphonesIn(...holdingListIds: string[]): void {
  const headphones = buildListItem({ id: EXISTING_LIST_ITEM_ID, name: HEADPHONES_NAME })
  listsApi.fetchListItems.mockImplementation((listId) =>
    Promise.resolve(
      buildEditorItems(
        holdingListIds.includes(listId) ? [{ ...headphones, listId, itemId: HEADPHONES_ID }] : [],
      ),
    ),
  )
}

beforeEach(() => {
  mockDesktopViewport(false)
  navigation.search = ''
  session.state = 'none'
  localStorage.clear()
  itemsApi.fetchCatalogItems.mockResolvedValue(catalogPage([HEADPHONES, CANDLES]))
  itemsApi.fetchCatalogItem.mockResolvedValue(HEADPHONES)
  itemsApi.fetchCatalogTags.mockResolvedValue([MUSIC_TAG, COSY_TAG])
  listsApi.fetchLists.mockResolvedValue(
    listsPage([VIEWED_LIST, WEDDING_LIST, PARTY_LIST, SHARED_LIST]),
  )
  holdHeadphonesIn()
  listsApi.addCatalogItemToList.mockResolvedValue(addedListItem())
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue([
    { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
  ])
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
  categoriesApi.fetchCategories.mockResolvedValue([KITCHEN_CATEGORY, OUTDOORS_CATEGORY])
})

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

describe('BrowseCatalog', () => {
  it('shows a loading skeleton, then product cards with price and shop count', async () => {
    renderBrowse()
    expect(screen.getByText('Loading gifts…')).toBeInTheDocument()
    const grid = await screen.findByRole('list', { name: 'Gifts' })
    expect(within(grid).getByRole('button', { name: HEADPHONES_NAME })).toBeInTheDocument()
    expect(grid).toHaveTextContent('from €149 · 2 shops')
  })

  it('shows the error state with a retry when the catalog fails to load', async () => {
    itemsApi.fetchCatalogItems.mockRejectedValueOnce(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'down',
        metadata: {},
      }),
    )
    renderBrowse()
    expect(await screen.findByText("The shelves didn't load")).toBeInTheDocument()
    expect(screen.getByText('Check your connection and try again.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('list', { name: 'Gifts' })).toBeInTheDocument()
  })

  it('shows an empty state when the catalog has no gift', async () => {
    itemsApi.fetchCatalogItems.mockResolvedValue(catalogPage([]))
    renderBrowse()
    expect(await screen.findByText('The shelves are still empty')).toBeInTheDocument()
  })

  it('loads the next page by itself when the end of the grid comes near', async () => {
    const reachEnd = stubIntersectionObserver()
    itemsApi.fetchCatalogItems
      .mockResolvedValueOnce(catalogPage([HEADPHONES], 2))
      .mockResolvedValueOnce({
        ...catalogPage([CANDLES], 2),
        pagination: { page: 2, limit: 12, total: 2, totalPages: 2 },
      })
    renderBrowse()
    await screen.findByRole('button', { name: HEADPHONES_NAME })
    expect(screen.queryByRole('button', { name: /Show more/ })).not.toBeInTheDocument()

    reachEnd()

    expect(await screen.findByRole('button', { name: CANDLES.name })).toBeInTheDocument()
    expect(itemsApi.fetchCatalogItems).toHaveBeenLastCalledWith({
      page: 2,
      limit: 12,
      sort: 'trending:desc',
    })
  })

  it('offers a retry when the next page fails, and stops watching the end of the grid', async () => {
    const reachEnd = stubIntersectionObserver()
    itemsApi.fetchCatalogItems
      .mockResolvedValueOnce(catalogPage([HEADPHONES], 2))
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce({
        ...catalogPage([CANDLES], 2),
        pagination: { page: 2, limit: 12, total: 2, totalPages: 2 },
      })
    renderBrowse()
    await screen.findByRole('button', { name: HEADPHONES_NAME })

    reachEnd()

    expect(await screen.findByRole('alert')).toHaveTextContent("More gifts didn't load")
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('button', { name: CANDLES.name })).toBeInTheDocument()
  })

  it('opens a product pop-in with the description and every shop with its price', async () => {
    renderBrowse()
    await userEvent.click(await screen.findByRole('button', { name: HEADPHONES_NAME }))
    const dialog = await screen.findByRole('dialog', { name: HEADPHONES_NAME })
    expect(within(dialog).getByText(HEADPHONES.description ?? '')).toBeInTheDocument()
    expect(within(dialog).getByText('Sonora Audio')).toBeInTheDocument()
    expect(within(dialog).getByText('€155')).toBeInTheDocument()
    expect(within(dialog).getByText('music')).toBeInTheDocument()
  })

  it('opens the sign-up gate for a logged-out visitor, returning to the add afterwards', async () => {
    renderBrowse()
    await userEvent.click(
      await screen.findByRole('button', { name: `Add ${HEADPHONES_NAME} to a list` }),
    )
    const dialog = await screen.findByRole('dialog')
    const returnPath = encodeURIComponent(`/browse?add=${HEADPHONES_ID}`)
    expect(within(dialog).getByRole('link', { name: 'Sign up with email' })).toHaveAttribute(
      'href',
      `/auth/signup?next=${returnPath}`,
    )
    expect(within(dialog).getByRole('link', { name: 'I already have an account' })).toHaveAttribute(
      'href',
      `/auth/login?next=${returnPath}`,
    )
  })
})

describe('Browse filters', () => {
  it('puts the search first, the categories as chips, and the tags under Filters', async () => {
    const user = userEvent.setup()
    renderBrowse()
    const search = screen.getByRole('searchbox', { name: 'Search gifts' })
    const category = await screen.findByRole('radiogroup', { name: 'Category' })
    expect(search.compareDocumentPosition(category)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(screen.queryByRole('radiogroup', { name: 'Tags' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Filters' }))

    const dialog = await screen.findByRole('dialog', { name: 'Filters' })
    expect(await within(dialog).findByRole('radiogroup', { name: 'Tags' })).toBeInTheDocument()
  })

  it('sorts by popularity, then by newest when the visitor asks for it', async () => {
    const user = userEvent.setup()
    renderBrowse()
    await user.click(screen.getByRole('button', { name: /Popular/ }))
    const sheet = await screen.findByRole('dialog', { name: 'Sort by' })
    await user.click(within(sheet).getByRole('radio', { name: /Newest/ }))

    expect(router.replace).toHaveBeenCalledWith('/browse?sort=newest', { scroll: false })
  })

  it('asks for the newest gifts first when the URL says so', async () => {
    navigation.search = 'sort=newest'
    renderBrowse()
    await screen.findByRole('list', { name: 'Gifts' })

    expect(itemsApi.fetchCatalogItems).toHaveBeenCalledWith({ page: 1, limit: 12 })
  })

  it('shows how many gifts match and removes one applied filter at a time', async () => {
    const user = userEvent.setup()
    navigation.search = 'category=kitchen&tag=cosy'
    renderBrowse()
    expect(await screen.findByText('2 gifts')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filters 2 active' })).toBeInTheDocument()

    await user.click(await screen.findByRole('button', { name: 'Remove filter Kitchen' }))

    expect(router.replace).toHaveBeenCalledWith('/browse?tag=cosy', { scroll: false })
  })

  it('changes nothing when the filters are closed without applying them', async () => {
    const user = userEvent.setup()
    renderBrowse()
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    await user.click(await screen.findByRole('radio', { name: 'cosy' }))
    await user.keyboard('{Escape}')

    expect(router.replace).not.toHaveBeenCalled()
  })

  it('opens the add form of the last used list when a product link is searched', async () => {
    const user = userEvent.setup()
    session.state = 'active'
    saveStoredUser(LEA)
    rememberLastUsedList(LEA_ID, WEDDING_LIST_ID)
    renderBrowse()

    await user.type(
      screen.getByRole('searchbox', { name: 'Search gifts' }),
      'https://shop.example/lamp{Enter}',
    )

    expect(router.push).toHaveBeenCalledWith(
      `/lists/${WEDDING_LIST_ID}?link=${encodeURIComponent('https://shop.example/lamp')}`,
    )
  })

  it('sends a signed-out visitor who searches a link to log in first', async () => {
    const user = userEvent.setup()
    renderBrowse()

    await user.type(
      screen.getByRole('searchbox', { name: 'Search gifts' }),
      'https://shop.example/lamp{Enter}',
    )

    expect(router.push).toHaveBeenCalledWith(expect.stringMatching(/^\/auth\/login\?next=/))
  })

  it('searches the typed words and writes them to the URL', async () => {
    const replaceState = vi.spyOn(window.history, 'replaceState')
    const user = userEvent.setup()
    renderBrowse()

    await user.type(screen.getByRole('searchbox', { name: 'Search gifts' }), ' lamp {Enter}')

    expect(replaceState).toHaveBeenLastCalledWith(null, '', '/browse?q=lamp')
  })

  it('searches while the visitor types, without Enter', async () => {
    const replaceState = vi.spyOn(window.history, 'replaceState')
    const user = userEvent.setup()
    renderBrowse()

    const search = screen.getByRole('searchbox', { name: 'Search gifts' })
    await user.type(search, 'lamp')

    await waitFor(() => {
      expect(replaceState).toHaveBeenLastCalledWith(null, '', '/browse?q=lamp')
    })
    expect(search).toHaveFocus()
  })

  it('does not search for a pasted product link', async () => {
    const replaceState = vi.spyOn(window.history, 'replaceState')
    replaceState.mockClear()
    const user = userEvent.setup()
    renderBrowse()

    await user.click(screen.getByRole('searchbox', { name: 'Search gifts' }))
    await user.paste('https://shop.example/lamp')
    await new Promise((resolve) => setTimeout(resolve, 400))

    expect(replaceState).not.toHaveBeenCalled()
  })

  it('shows the catalog tags as chips and writes the chosen one to the URL', async () => {
    navigation.search = 'category=kitchen'
    renderBrowse()
    await userEvent.click(screen.getByRole('button', { name: /^Filters/ }))
    const chips = await screen.findByRole('radiogroup', { name: 'Tags' })
    expect(within(chips).getByRole('radio', { name: 'Any' })).toBeChecked()
    await userEvent.click(within(chips).getByRole('radio', { name: 'cosy' }))
    await userEvent.click(await screen.findByRole('button', { name: 'See 2 gifts' }))
    expect(router.replace).toHaveBeenCalledWith('/browse?category=kitchen&tag=cosy', {
      scroll: false,
    })
  })

  it('searches the catalog with the tag from the URL, combined with the category', async () => {
    navigation.search = 'category=kitchen&tag=Cosy'
    renderBrowse()
    await userEvent.click(screen.getByRole('button', { name: /^Filters/ }))
    const chips = await screen.findByRole('radiogroup', { name: 'Tags' })
    expect(within(chips).getByRole('radio', { name: 'cosy' })).toBeChecked()
    expect(itemsApi.fetchCatalogItems).toHaveBeenCalledWith({
      page: 1,
      limit: 12,
      category: 'kitchen',
      tag: 'cosy',
      sort: 'trending:desc',
    })
  })

  it('leaves the tag section out when the catalog has no tag or the tags fail to load', async () => {
    itemsApi.fetchCatalogTags.mockResolvedValue([])
    renderBrowse()
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await screen.findByRole('radiogroup', { name: 'Category' })
    expect(screen.queryByRole('radiogroup', { name: 'Tags' })).not.toBeInTheDocument()
  })

  it('clears the category and the tag when the filters find nothing', async () => {
    navigation.search = 'category=outdoors&tag=cosy'
    itemsApi.fetchCatalogItems.mockResolvedValue(catalogPage([]))
    renderBrowse()
    expect(await screen.findByText('Nothing matches these filters yet')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(router.replace).toHaveBeenCalledWith('/browse', { scroll: false })
  })

  it('searches the catalog with the query and the category from the URL', async () => {
    navigation.search = 'q=headphones&category=Kitchen'
    renderBrowse()
    expect(await screen.findByRole('button', { name: HEADPHONES_NAME })).toBeInTheDocument()
    expect(itemsApi.fetchCatalogItems).toHaveBeenCalledWith({
      page: 1,
      limit: 12,
      query: 'headphones',
      category: 'kitchen',
      sort: 'trending:desc',
    })
  })

  it('shows the top-level categories as chips and filters on the chosen one', async () => {
    navigation.search = 'q=lamp'
    renderBrowse()
    const chips = await screen.findByRole('radiogroup', { name: 'Category' })
    expect(within(chips).getByRole('radio', { name: 'All' })).toBeChecked()
    expect(within(chips).queryByRole('radio', { name: 'Cookware' })).not.toBeInTheDocument()
    await userEvent.click(within(chips).getByRole('radio', { name: 'Outdoors' }))
    expect(router.replace).toHaveBeenCalledWith('/browse?q=lamp&category=outdoors', {
      scroll: false,
    })
  })

  it('offers to tell us what was missing when a search finds nothing', async () => {
    navigation.search = 'q=purple+yak'
    itemsApi.fetchCatalogItems.mockResolvedValue(catalogPage([]))
    renderBrowse()
    expect(await screen.findByText('No “purple yak” in the catalog… yet')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: "Can't find it? Tell us what you were looking for" }),
    ).toHaveAttribute('href', '/feedback?type=idea&query=purple+yak')
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(router.replace).toHaveBeenCalledWith('/browse', { scroll: false })
  })

  it('lets the user leave an empty category', async () => {
    navigation.search = 'category=outdoors'
    itemsApi.fetchCatalogItems.mockResolvedValue(catalogPage([]))
    renderBrowse()
    expect(await screen.findByText('Nothing in this category yet')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Tell us/ })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'See every category' }))
    expect(router.replace).toHaveBeenCalledWith('/browse', { scroll: false })
  })

  it('keeps the catalog when the categories fail to load', async () => {
    categoriesApi.fetchCategories.mockRejectedValue(new Error('down'))
    renderBrowse()
    expect(await screen.findByRole('list', { name: 'Gifts' })).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByRole('radiogroup', { name: 'Category' })).not.toBeInTheDocument()
    })
  })
})

describe('List picker', () => {
  beforeEach(() => {
    session.state = 'active'
    saveStoredUser(LEA)
  })

  async function openPicker(): Promise<HTMLElement> {
    renderBrowse()
    await userEvent.click(
      await screen.findByRole('button', { name: `Add ${HEADPHONES_NAME} to a list` }),
    )
    return screen.findByRole('dialog')
  }

  it('preselects the last used list, lets the user change it and set the quantity', async () => {
    rememberLastUsedList(LEA_ID, PARTY_LIST_ID)
    const dialog = await openPicker()
    const partyList = await within(dialog).findByRole('radio', { name: /Ben turns 6/ })
    expect(partyList).toBeChecked()
    expect(partyList).toHaveTextContent('last used')
    expect(within(dialog).getByRole('radio', { name: /Baby Nour/ })).toHaveTextContent(
      'shared with you',
    )
    await userEvent.click(within(dialog).getByRole('radio', { name: /Léa & Axel's wedding/ }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Increase' }))
    await userEvent.click(
      within(dialog).getByRole('button', { name: "Add to Léa & Axel's wedding" }),
    )
    await waitFor(() => {
      expect(listsApi.addCatalogItemToList).toHaveBeenCalledWith({
        listId: WEDDING_LIST_ID,
        item: { itemId: HEADPHONES_ID, quantityDesired: 2 },
      })
    })
    expect(notify.notifySuccess).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Added to Léa & Axel's wedding" }),
    )
    expect(readLastUsedListId(LEA_ID)).toBe(WEDDING_LIST_ID)
  })

  it('offers a link to the list in the success toast', async () => {
    const dialog = await openPicker()
    await userEvent.click(await within(dialog).findByRole('button', { name: /^Add to / }))
    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalled()
    })
    const [toast] = notify.notifySuccess.mock.calls[0] ?? []
    toast?.action?.onClick()
    expect(router.push).toHaveBeenCalledWith(`/lists/${WEDDING_LIST_ID}`)
  })

  it('marks the lists that already hold the gift and preselects another one', async () => {
    rememberLastUsedList(LEA_ID, WEDDING_LIST_ID)
    holdHeadphonesIn(WEDDING_LIST_ID)
    renderBrowse()
    const addAgain = await screen.findByRole('button', {
      name: `${HEADPHONES_NAME} is already in your lists. Add it to another list`,
    })
    expect(screen.getAllByText('In my list')).toHaveLength(1)
    await userEvent.click(addAgain)
    const dialog = await screen.findByRole('dialog')
    const weddingList = await within(dialog).findByRole('radio', { name: /Léa & Axel's wedding/ })
    expect(weddingList).not.toBeChecked()
    expect(weddingList).toHaveTextContent('already in it')
    expect(within(dialog).getByRole('radio', { name: /Ben turns 6/ })).toBeChecked()
  })

  it('never shows a duplicate error: a list found to hold the gift is marked and left', async () => {
    listsApi.addCatalogItemToList.mockRejectedValueOnce(
      new ApiError({
        status: 409,
        code: 'LIST_ITEM_ALREADY_EXISTS',
        message: 'exists',
        metadata: {},
      }),
    )
    const dialog = await openPicker()
    await userEvent.click(
      await within(dialog).findByRole('button', { name: "Add to Léa & Axel's wedding" }),
    )
    expect(
      await within(dialog).findByRole('radio', { name: /Léa & Axel's wedding/ }),
    ).toHaveTextContent('already in it')
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument()
    expect(within(dialog).getByRole('radio', { name: /Ben turns 6/ })).toBeChecked()
  })

  it('offers to add more or start a new list when every list already holds the gift', async () => {
    holdHeadphonesIn(WEDDING_LIST_ID, PARTY_LIST_ID, SHARED_LIST_ID)
    renderBrowse()
    await userEvent.click(await screen.findByRole('button', { name: /is already in your lists/ }))
    const dialog = await screen.findByRole('dialog')
    expect(
      await within(dialog).findByText(
        'Already in all your lists: add more to one of them, or start a new list.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'New list' })).toBeEnabled()

    listsApi.addCatalogItemToList.mockRejectedValueOnce(
      new ApiError({
        status: 409,
        code: 'LIST_ITEM_ALREADY_EXISTS',
        message: 'exists',
        metadata: { listItemId: EXISTING_LIST_ITEM_ID, quantityDesired: 2 },
      }),
    )
    listItemsApi.updateListItemQuantity.mockResolvedValue({} as ListItemDetailParsed)
    await userEvent.click(within(dialog).getByRole('button', { name: /^Add one more to / }))

    await waitFor(() => {
      expect(listItemsApi.updateListItemQuantity).toHaveBeenCalledWith(EXISTING_LIST_ITEM_ID, 3)
    })
  })

  it('marks the card as soon as the gift is added, without loading the catalog again', async () => {
    const dialog = await openPicker()
    await within(dialog).findByRole('radio', { name: /Léa & Axel's wedding/ })
    const catalogRequestCount = itemsApi.fetchCatalogItems.mock.calls.length
    listsApi.fetchListItems.mockReturnValue(new Promise(() => undefined))
    listsApi.addCatalogItemToList.mockResolvedValue({
      ...addedListItem(),
      itemId: HEADPHONES_ID,
    })
    await userEvent.click(await within(dialog).findByRole('button', { name: /^Add to / }))
    expect(
      await screen.findByRole('button', { name: /is already in your lists/ }),
    ).toBeInTheDocument()
    expect(itemsApi.fetchCatalogItems).toHaveBeenCalledTimes(catalogRequestCount)
  })

  it('ignores the membership the API may still send', async () => {
    itemsApi.fetchCatalogItems.mockResolvedValue(
      catalogPage([{ ...HEADPHONES, inMyListIds: [WEDDING_LIST_ID] }]),
    )
    renderBrowse()
    expect(
      await screen.findByRole('button', { name: `Add ${HEADPHONES_NAME} to a list` }),
    ).toBeInTheDocument()
    expect(screen.queryByText('In my list')).not.toBeInTheDocument()
  })

  it('leaves out the lists the user can only view', async () => {
    const dialog = await openPicker()
    expect(await within(dialog).findByRole('radio', { name: /Léa & Axel's wedding/ })).toBeChecked()
    expect(within(dialog).queryByRole('radio', { name: /housewarming/ })).not.toBeInTheDocument()
  })

  it('asks a user whose email is not confirmed to confirm it instead of signing up', async () => {
    session.state = 'email_not_verified'
    const dialog = await openPicker()
    expect(within(dialog).getByText('Confirm your email first')).toBeInTheDocument()
    expect(
      within(dialog).queryByRole('link', { name: 'Sign up with email' }),
    ).not.toBeInTheDocument()
  })

  it('goes back to the lists with the new one selected when adding to it fails', async () => {
    listsApi.createList.mockResolvedValue(
      buildEditorList({
        id: NEW_LIST_ID,
        title: 'My partyList wishes',
        slug: 'my-partyList-wishes',
      }),
    )
    listsApi.addCatalogItemToList.mockRejectedValueOnce(
      new ApiError({
        status: 0,
        code: ClientErrorCode.NETWORK_ERROR,
        message: 'offline',
        metadata: {},
      }),
    )
    const dialog = await openPicker()
    await userEvent.click(await within(dialog).findByRole('button', { name: 'New list' }))
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: /Name/ }),
      'My partyList wishes',
    )
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create & add' }))
    const newList = await within(dialog).findByRole('radio', { name: /My partyList wishes/ })
    expect(newList).toBeChecked()
    expect(within(dialog).getByRole('alert')).toBeInTheDocument()
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Add to My partyList wishes' }),
    )
    await waitFor(() => {
      expect(notify.notifySuccess).toHaveBeenCalled()
    })
  })

  it('asks to create a list first when the user has none, then creates it and adds the gift', async () => {
    listsApi.fetchLists.mockResolvedValue(listsPage([]))
    listsApi.createList.mockResolvedValue(
      buildEditorList({
        id: PARTY_LIST_ID,
        title: 'My partyList wishes',
        slug: 'my-partyList-wishes',
      }),
    )
    const dialog = await openPicker()
    expect(
      await within(dialog).findByRole('heading', { name: 'Create a list first' }),
    ).toBeInTheDocument()
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: /Name/ }),
      'My partyList wishes',
    )
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create & add' }))
    await waitFor(() => {
      expect(listsApi.addCatalogItemToList).toHaveBeenCalledWith({
        listId: PARTY_LIST_ID,
        item: { itemId: HEADPHONES_ID, quantityDesired: 1 },
      })
    })
    expect(listsApi.createList.mock.calls[0]?.[0]).toMatchObject({ title: 'My partyList wishes' })
  })

  it('reopens on the picker after sign-up when the page carries the item to add', async () => {
    navigation.search = `add=${HEADPHONES_ID}`
    renderBrowse()
    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByRole('radio', { name: /Léa & Axel's wedding/ })).toBeChecked()
    expect(itemsApi.fetchCatalogItem).toHaveBeenCalledWith(HEADPHONES_ID)
    expect(router.replace).toHaveBeenCalledWith('/browse', { scroll: false })
  })

  it('tells the user when the gift to resume is no longer in the catalog', async () => {
    navigation.search = `add=${HEADPHONES_ID}`
    itemsApi.fetchCatalogItem.mockRejectedValue(
      new ApiError({ status: 404, code: 'NOT_FOUND', message: 'gone', metadata: {} }),
    )
    renderBrowse()
    await waitFor(() => {
      expect(notify.notifyError).toHaveBeenCalledWith({
        title: "We couldn't bring your gift back",
        description: 'This gift is no longer in the catalog.',
      })
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('browse helpers', () => {
  it('trims the search query and caps it at the API limit', () => {
    expect(parseSearchQueryParam('  yak  ')).toBe('yak')
    expect(parseSearchQueryParam(null)).toBe('')
    expect(parseSearchQueryParam('a'.repeat(MAX_ITEM_SEARCH_QUERY_LENGTH + 1))).toHaveLength(
      MAX_ITEM_SEARCH_QUERY_LENGTH,
    )
  })

  it('accepts only a slug as the category', () => {
    expect(parseCategoryParam(' Kitchen ')).toBe('kitchen')
    expect(parseCategoryParam('first-home')).toBe('first-home')
    expect(parseCategoryParam('<script>')).toBeNull()
    expect(parseCategoryParam(null)).toBeNull()
  })

  it('accepts only a slug as the tag', () => {
    expect(parseTagParam(' Eco ')).toBe('eco')
    expect(parseTagParam('for-two')).toBe('for-two')
    expect(parseTagParam('"><img>')).toBeNull()
    expect(parseTagParam(null)).toBeNull()
  })

  it('keeps unrelated params when it writes the filters to the URL', () => {
    const current = new URLSearchParams('add=x&q=old&category=kitchen')
    const filters = { query: 'new', categorySlug: null, tagSlug: 'eco', sort: 'popular' } as const
    expect(buildBrowseSearch(current, filters)).toBe('add=x&q=new&tag=eco')
  })

  it('accepts only a uuid as the item to add', () => {
    expect(parseAddItemIdParam(HEADPHONES_ID)).toBe(HEADPHONES_ID)
    expect(parseAddItemIdParam('https://evil.example')).toBeNull()
    expect(parseAddItemIdParam(null)).toBeNull()
  })

  it('falls back to the first list when the last used one is gone', () => {
    expect(resolvePreselectedListId([WEDDING_LIST, PARTY_LIST], PARTY_LIST_ID)).toBe(PARTY_LIST_ID)
    expect(resolvePreselectedListId([WEDDING_LIST], PARTY_LIST_ID)).toBe(WEDDING_LIST_ID)
    expect(resolvePreselectedListId([], null)).toBeNull()
  })

  it('names a shop from its source host when it has no shop record', () => {
    const [offer] = listShopOffers([
      buildSource('3d3d3d3d-3d3d-4d3d-8d3d-3d3d3d3d3d3d', null, null),
    ])
    expect(offer).toMatchObject({ shopName: 'sonora-audio.example', price: null })
  })

  it('strips www only at the start of a source host', () => {
    const [offer] = listShopOffers([
      {
        ...buildSource('3d3d3d3d-3d3d-4d3d-8d3d-3d3d3d3d3d3d', null, null),
        sourceUrl: 'https://shop.awww.example/candles',
      },
    ])
    expect(offer?.shopName).toBe('shop.awww.example')
  })

  it('keeps the last used list per user', () => {
    rememberLastUsedList(LEA_ID, WEDDING_LIST_ID)
    expect(readLastUsedListId(LEA_ID)).toBe(WEDDING_LIST_ID)
    expect(readLastUsedListId(SAM_ID)).toBeNull()
    localStorage.setItem(`keimelion_last_used_list:${SAM_ID}`, 'not-a-uuid')
    expect(readLastUsedListId(SAM_ID)).toBeNull()
  })
})
