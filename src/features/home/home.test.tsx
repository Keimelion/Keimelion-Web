import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import type {
  ItemsListQueryInput,
  ItemsListResponseParsed,
  ListsListQueryInput,
  ListsListResponseParsed,
  OccasionTypesListResponseParsed,
  UserDetailParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { rememberLastUsedList } from '@/features/lists/last-used-list'
import type { MyList } from '@/features/lists/my-lists'
import { buildEditorList, LEA_ID, WEDDING_LIST_ID, WEDDING_TYPE_ID } from '@/test/list-fixtures'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { PopularGifts } from './components/popular-gifts'
import { SignedInHome } from './components/signed-in-home'
import { buildInspirationCards } from './inspiration'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const listsApi = vi.hoisted(() => ({
  fetchLists: vi.fn<(query: ListsListQueryInput) => Promise<ListsListResponseParsed>>(),
}))
const itemsApi = vi.hoisted(() => ({
  fetchCatalogItems: vi.fn<(query: ItemsListQueryInput) => Promise<ItemsListResponseParsed>>(),
  fetchCatalogItem: vi.fn(),
}))
const occasionTypesApi = vi.hoisted(() => ({
  fetchOccasionTypes: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/items/items.api', () => itemsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/data-access/users/users.api', () => usersApi)

const OCCASION_TYPES: OccasionTypesListResponseParsed = [
  { id: '55555555-5555-4555-8555-555555555555', slug: 'other', label: 'Other', emoji: null },
  {
    id: '99999999-9999-4999-8999-999999999999',
    slug: 'christmas',
    label: 'Christmas',
    emoji: null,
  },
  { id: WEDDING_TYPE_ID, slug: 'wedding', label: 'Wedding', emoji: null },
]

const LEA = { id: LEA_ID, username: 'Léa' } as UserDetailParsed

const WEDDING_LIST: MyList = buildEditorList({ eventDate: null })

function listsPage(items: MyList[]): ListsListResponseParsed {
  return { items, pagination: { page: 1, limit: 20, total: items.length, totalPages: 1 } }
}

beforeEach(() => {
  mockDesktopViewport(false)
  localStorage.clear()
  listsApi.fetchLists.mockResolvedValue(listsPage([WEDDING_LIST]))
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue(OCCASION_TYPES)
  usersApi.fetchCurrentUser.mockResolvedValue(LEA)
})

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

describe('SignedInHome', () => {
  it('greets the user and shows their lists as short cards', async () => {
    renderWithQueryClient(<SignedInHome />)
    expect(await screen.findByText('hi Léa!')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: "Léa & Axel's wedding" })).toHaveAttribute(
      'href',
      `/lists/${WEDDING_LIST_ID}`,
    )
    expect(screen.queryByText('Pick up where you left off')).not.toBeInTheDocument()
  })

  it('offers to continue on the last used list', async () => {
    rememberLastUsedList(LEA_ID, WEDDING_LIST_ID)
    renderWithQueryClient(<SignedInHome />)
    const continueLink = await screen.findByRole('link', { name: /Pick up where you left off/ })
    expect(continueLink).toHaveAttribute('href', `/lists/${WEDDING_LIST_ID}`)
  })

  it('invites to create a first list when there is none', async () => {
    listsApi.fetchLists.mockResolvedValue(listsPage([]))
    renderWithQueryClient(<SignedInHome />)
    expect(await screen.findByText('No list yet')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Create my list' })[0]).toHaveAttribute(
      'href',
      '/lists/new',
    )
  })

  it('shows an error state with retry when the lists fail', async () => {
    listsApi.fetchLists.mockRejectedValueOnce(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
    )
    renderWithQueryClient(<SignedInHome />)
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('link', { name: "Léa & Axel's wedding" })).toBeInTheDocument()
  })
})

describe('PopularGifts', () => {
  it('hides the section when the catalog is empty', async () => {
    itemsApi.fetchCatalogItems.mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 12, total: 0, totalPages: 0 },
    })
    const { container } = renderWithQueryClient(<PopularGifts />)
    await vi.waitFor(() => {
      expect(container).toBeEmptyDOMElement()
    })
  })

  it('keeps the section with a retry when the catalog fails', async () => {
    itemsApi.fetchCatalogItems.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'boom', metadata: {} }),
    )
    renderWithQueryClient(<PopularGifts />)
    expect(await screen.findByText("The shelves didn't load")).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See all' })).toHaveAttribute('href', '/browse')
  })
})

describe('buildInspirationCards', () => {
  it('orders the known occasions as on the landing and skips unknown ones', () => {
    const cards = buildInspirationCards(OCCASION_TYPES)
    expect(cards.map(({ occasion }) => occasion.slug)).toEqual(['wedding', 'other'])
    expect(cards[0]?.titleId).toBe('home.inspiration.wedding_title')
  })
})
