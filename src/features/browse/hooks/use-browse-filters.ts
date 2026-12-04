'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import { appendSearch, buildBrowseSearch } from '@/features/browse/browse'
import type { BrowseFilters } from '@/features/browse/browse'
import { parseCategoryParam, parseSearchQueryParam } from '@/features/browse/browse.input-schemas'
import { BROWSE_CATEGORY_PARAM, BROWSE_QUERY_PARAM } from '@/lib/app-paths'

export interface BrowseFiltersState {
  filters: BrowseFilters
  setQuery: (query: string) => void
  setCategorySlug: (categorySlug: string | null) => void
  clearQuery: () => void
}

export function useBrowseFilters(): BrowseFiltersState {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const query = parseSearchQueryParam(searchParams.get(BROWSE_QUERY_PARAM))
  const categorySlug = parseCategoryParam(searchParams.get(BROWSE_CATEGORY_PARAM))
  const filters = useMemo(() => ({ query, categorySlug }), [query, categorySlug])

  const applyFilters = useCallback(
    (nextFilters: BrowseFilters): void => {
      const search = buildBrowseSearch(new URLSearchParams(searchParams), nextFilters)
      router.replace(appendSearch(pathname, search), { scroll: false })
    },
    [router, pathname, searchParams],
  )

  const setQuery = useCallback(
    (nextQuery: string): void => {
      applyFilters({ ...filters, query: parseSearchQueryParam(nextQuery) })
    },
    [applyFilters, filters],
  )
  const setCategorySlug = useCallback(
    (nextCategorySlug: string | null): void => {
      applyFilters({ ...filters, categorySlug: nextCategorySlug })
    },
    [applyFilters, filters],
  )
  const clearQuery = useCallback((): void => {
    applyFilters({ ...filters, query: '' })
  }, [applyFilters, filters])

  return { filters, setQuery, setCategorySlug, clearQuery }
}
