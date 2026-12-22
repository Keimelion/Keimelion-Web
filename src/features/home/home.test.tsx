import { screen } from '@testing-library/react'
import { ApiError } from '@keimelion/sdk/client'
import type { ItemsListQueryInput, ItemsListResponseParsed } from '@keimelion/sdk/schemas'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithQueryClient } from '@/test/test-utils'
import { mockDesktopViewport } from '@/test/viewport-mock'
import { PopularGifts } from './components/popular-gifts'

vi.mock('motion/react', async (importOriginal) => {
  const { mockMotionWithReducedMotionPreference } = await import('@/test/reduced-motion-mock')
  return mockMotionWithReducedMotionPreference(importOriginal)
})

const itemsApi = vi.hoisted(() => ({
  fetchCatalogItems: vi.fn<(query: ItemsListQueryInput) => Promise<ItemsListResponseParsed>>(),
  fetchCatalogItem: vi.fn(),
}))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  unstable_rethrow: vi.fn(),
}))
vi.mock('@/data-access/items/items.api', () => itemsApi)

beforeEach(() => {
  mockDesktopViewport(false)
  localStorage.clear()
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
