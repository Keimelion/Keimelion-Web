import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@keimelion/sdk/client'
import type {
  InspirationListSummaryParsed,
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
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { PopularGifts } from './components/popular-gifts'
import { SignedInHome } from './components/signed-in-home'
import { buildInspirationCards, HomeInspirationKinds } from './inspiration'
import { loadHomeInspiration } from './load-home-inspiration'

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
const serverApi = vi.hoisted(() => ({
  fetchInspirationListsOnServer: vi.fn<() => Promise<InspirationListSummaryParsed[]>>(),
  fetchOccasionTypesOnServer: vi.fn<() => Promise<OccasionTypesListResponseParsed>>(),
}))
const usersApi = vi.hoisted(() => ({ fetchCurrentUser: vi.fn<() => Promise<UserDetailParsed>>() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  unstable_rethrow: vi.fn(),
}))
vi.mock('@/data-access/lists/lists.api', () => listsApi)
vi.mock('@/data-access/items/items.api', () => itemsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
vi.mock('@/data-access/users/users.api', () => usersApi)
vi.mock('@/data-access/public-lists/public-lists.server-api', () => ({
  fetchInspirationListsOnServer: serverApi.fetchInspirationListsOnServer,
}))
vi.mock('@/data-access/occasion-types/occasion-types.server-api', () => ({
  fetchOccasionTypesOnServer: serverApi.fetchOccasionTypesOnServer,
}))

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

  it('goes straight to the list cards, without a pick-up row, even after a list was used', async () => {
    rememberLastUsedList(LEA_ID, WEDDING_LIST_ID)
    renderWithQueryClient(<SignedInHome />)
    expect(await screen.findByRole('link', { name: "Léa & Axel's wedding" })).toBeInTheDocument()
    expect(screen.queryByText('Pick up where you left off')).not.toBeInTheDocument()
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

const FIRST_YEAR_LIST: InspirationListSummaryParsed = {
  id: '77777777-7777-4777-8777-777777777777',
  slug: 'first-year-essentials',
  title: 'The first-year essentials',
  description: null,
  occasionType: { id: WEDDING_TYPE_ID, slug: 'birth', label: 'Birth', emoji: null },
  itemCount: 24,
  cover: null,
  createdAt: new Date('2026-11-01T00:00:00.000Z'),
  updatedAt: new Date('2026-11-01T00:00:00.000Z'),
}

describe('buildInspirationCards', () => {
  const t = createEnglishServerTranslate()

  it('turns the inspiration lists into occasion cards linking to their public page', () => {
    const cards = buildInspirationCards({
      inspiration: {
        kind: HomeInspirationKinds.LISTS,
        lists: [
          FIRST_YEAR_LIST,
          { ...FIRST_YEAR_LIST, id: 'single', occasionType: null, itemCount: 1 },
        ],
      },
      isSignedIn: false,
      t,
    })
    expect(cards).toEqual([
      {
        id: FIRST_YEAR_LIST.id,
        occasionSlug: 'birth',
        label: 'Birth',
        title: 'The first-year essentials',
        detail: '24 gifts',
        href: '/l/first-year-essentials',
      },
      expect.objectContaining({ occasionSlug: null, label: 'Inspiration', detail: '1 gift' }),
    ])
  })

  it('falls back to the occasion cards, ordered as on the landing, without inspiration lists', () => {
    const cards = buildInspirationCards({
      inspiration: { kind: HomeInspirationKinds.OCCASIONS, occasionTypes: OCCASION_TYPES },
      isSignedIn: false,
      t,
    })
    expect(cards.map(({ occasionSlug }) => occasionSlug)).toEqual(['wedding', 'other'])
    expect(cards[0]).toMatchObject({
      title: 'A wedding to remember',
      detail: 'Start this list',
      href: `/auth/signup?next=%2Flists%2Fnew%3Foccasion%3D${WEDDING_TYPE_ID}`,
    })
  })

  it('sends a signed-in user straight to the new list form from an occasion card', () => {
    const cards = buildInspirationCards({
      inspiration: { kind: HomeInspirationKinds.OCCASIONS, occasionTypes: OCCASION_TYPES },
      isSignedIn: true,
      t,
    })
    expect(cards[0]?.href).toBe(`/lists/new?occasion=${WEDDING_TYPE_ID}`)
  })
})

describe('loadHomeInspiration', () => {
  beforeEach(() => {
    serverApi.fetchOccasionTypesOnServer.mockResolvedValue(OCCASION_TYPES)
  })

  it('returns the inspiration lists without loading the occasions', async () => {
    serverApi.fetchInspirationListsOnServer.mockResolvedValue([FIRST_YEAR_LIST])
    await expect(loadHomeInspiration()).resolves.toEqual({
      kind: HomeInspirationKinds.LISTS,
      lists: [FIRST_YEAR_LIST],
    })
    expect(serverApi.fetchOccasionTypesOnServer).not.toHaveBeenCalled()
  })

  it('falls back to the occasions when there is no inspiration list', async () => {
    serverApi.fetchInspirationListsOnServer.mockResolvedValue([])
    await expect(loadHomeInspiration()).resolves.toEqual({
      kind: HomeInspirationKinds.OCCASIONS,
      occasionTypes: OCCASION_TYPES,
    })
  })

  it('falls back to the occasions when the inspiration lists fail', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    serverApi.fetchInspirationListsOnServer.mockRejectedValue(
      new ApiError({
        status: 429,
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'slow down',
        metadata: {},
      }),
    )
    await expect(loadHomeInspiration()).resolves.toEqual({
      kind: HomeInspirationKinds.OCCASIONS,
      occasionTypes: OCCASION_TYPES,
    })
    expect(consoleError).toHaveBeenCalledOnce()
    consoleError.mockRestore()
  })
})
