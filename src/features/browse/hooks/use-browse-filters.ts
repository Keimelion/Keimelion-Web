'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { buildBrowseSearch, NO_BROWSE_FILTERS } from '@/features/browse/browse'
import type { BrowseBudget, BrowseFilters, BrowseSort } from '@/features/browse/browse'
import {
  parseBudgetParam,
  parseCategoryParam,
  parseSearchQueryParam,
  parseSortParam,
  parseTagParam,
} from '@/features/browse/browse.input-schemas'
import { appendSearch } from '@/lib/append-search'
import {
  BROWSE_BUDGET_PARAM,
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
  setBudget: (budget: BrowseBudget) => void
  clearTag: () => void
  clearFilters: () => void
}

export function useBrowseFilters(): BrowseFiltersState {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const query = parseSearchQueryParam(searchParams.get(BROWSE_QUERY_PARAM))
  const categorySlug = parseCategoryParam(searchParams.get(BROWSE_CATEGORY_PARAM))
  const tagSlug = parseTagParam(searchParams.get(BROWSE_TAG_PARAM))
  const budget = parseBudgetParam(searchParams.get(BROWSE_BUDGET_PARAM))
  const sort = parseSortParam(searchParams.get(BROWSE_SORT_PARAM))
  const filters = useMemo(
    () => ({ query, categorySlug, tagSlug, budget, sort }),
    [query, categorySlug, tagSlug, budget, sort],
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
  const setBudget = useCallback(
    (nextBudget: BrowseBudget): void => {
      applyFilters({ budget: nextBudget })
    },
    [applyFilters],
  )
  const setSort = useCallback(
    (nextSort: BrowseSort): void => {
      applyFilters({ sort: nextSort })
    },
    [applyFilters],
  )
  const clearTag = useCallback((): void => {
    applyFilters({ tagSlug: null })
  }, [applyFilters])
  const clearFilters = useCallback((): void => {
    applyFilters({ ...NO_BROWSE_FILTERS, sort: latestFiltersRef.current.sort })
  }, [applyFilters])

  return {
    filters,
    setQuery,
    setCategorySlug,
    setBudget,
    setSort,
    clearTag,
    clearFilters,
  }
}
