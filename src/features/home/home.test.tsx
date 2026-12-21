import { screen } from '@testing-library/react'
import { ApiError } from '@keimelion/sdk/client'
import type {
  InspirationListSummaryParsed,
  ItemsListQueryInput,
  ItemsListResponseParsed,
  OccasionTypesListResponseParsed,
} from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WEDDING_TYPE_ID } from '@/test/list-fixtures'
import { renderWithQueryClient } from '@/test/test-utils'
import { createEnglishServerTranslate } from '@/test/server-translate-mock'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { PopularGifts } from './components/popular-gifts'
import { buildInspirationCards, HomeInspirationKinds } from './inspiration'
import { loadHomeInspiration } from './load-home-inspiration'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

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

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  unstable_rethrow: vi.fn(),
}))
vi.mock('@/data-access/items/items.api', () => itemsApi)
vi.mock('@/data-access/occasion-types/occasion-types.api', () => occasionTypesApi)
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

beforeEach(() => {
  mockDesktopViewport(false)
  localStorage.clear()
  occasionTypesApi.fetchOccasionTypes.mockResolvedValue(OCCASION_TYPES)
})

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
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
    expect(screen.getByRole('link', { name: 'See all' })).toHaveAttribute('href', '/en/browse')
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

  it('turns the inspiration lists into occasion cards linking to their example page', () => {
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
        href: '/inspiration/first-year-essentials',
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
      detail: 'Start with this list',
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
