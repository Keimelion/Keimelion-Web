'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { buildBrowseSearch } from '@/features/browse/browse'
import type { BrowseFilters, BrowseSort } from '@/features/browse/browse'
import {
  parseCategoryParam,
  parseSearchQueryParam,
  parseSortParam,
  parseTagParam,
} from '@/features/browse/browse.input-schemas'
import { appendSearch } from '@/lib/append-search'
import {
  BROWSE_CATEGORY_PARAM,
  BROWSE_QUERY_PARAM,
  BROWSE_SORT_PARAM,
  BROWSE_TAG_PARAM,
} from '@/lib/app-paths'

export interface BrowseFiltersState {
  filters: BrowseFilters
  setQuery: (query: string) => void
  setCategorySlug: (categorySlug: string | null) => void
  setSort: (sort: BrowseSort) => void
  setFilters: (filters: Pick<BrowseFilters, 'categorySlug' | 'tagSlug'>) => void
  setTagSlug: (tagSlug: string | null) => void
  clearQuery: () => void
  clearFilters: () => void
}

export function useBrowseFilters(): BrowseFiltersState {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const query = parseSearchQueryParam(searchParams.get(BROWSE_QUERY_PARAM))
  const categorySlug = parseCategoryParam(searchParams.get(BROWSE_CATEGORY_PARAM))
  const tagSlug = parseTagParam(searchParams.get(BROWSE_TAG_PARAM))
  const sort = parseSortParam(searchParams.get(BROWSE_SORT_PARAM))
  const filters = useMemo(
    () => ({ query, categorySlug, tagSlug, sort }),
    [query, categorySlug, tagSlug, sort],
  )
  const latestFiltersRef = useRef<BrowseFilters>(filters)

  useEffect(() => {
    latestFiltersRef.current = filters
  }, [filters])

  const resolveHref = useCallback(
    (nextFilters: BrowseFilters): string =>
      appendSearch(pathname, buildBrowseSearch(new URLSearchParams(searchParams), nextFilters)),
    [pathname, searchParams],
  )

  const applyFilters = useCallback(
    (changes: Partial<BrowseFilters>): void => {
      const nextFilters = { ...latestFiltersRef.current, ...changes }
      latestFiltersRef.current = nextFilters
      router.replace(resolveHref(nextFilters), { scroll: false })
    },
    [router, resolveHref],
  )

  const setQuery = useCallback(
    (nextQuery: string): void => {
      const nextFilters = { ...latestFiltersRef.current, query: nextQuery }
      latestFiltersRef.current = nextFilters
      window.history.replaceState(null, '', resolveHref(nextFilters))
    },
    [resolveHref],
  )
  const setCategorySlug = useCallback(
    (nextCategorySlug: string | null): void => {
      applyFilters({ categorySlug: nextCategorySlug })
    },
    [applyFilters],
  )
  const setTagSlug = useCallback(
    (nextTagSlug: string | null): void => {
      applyFilters({ tagSlug: nextTagSlug })
    },
    [applyFilters],
  )
  const setSort = useCallback(
    (nextSort: BrowseSort): void => {
      applyFilters({ sort: nextSort })
    },
    [applyFilters],
  )
  const clearQuery = useCallback((): void => {
    applyFilters({ query: '' })
  }, [applyFilters])
  const clearFilters = useCallback((): void => {
    applyFilters({ categorySlug: null, tagSlug: null })
  }, [applyFilters])

  return {
    filters,
    setQuery,
    setCategorySlug,
    setTagSlug,
    setSort,
    setFilters: applyFilters,
    clearQuery,
    clearFilters,
  }
}
