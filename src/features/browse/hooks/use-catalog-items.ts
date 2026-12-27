'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query'
import type { ItemsListResponseParsed } from '@keimelion/sdk/schemas'
import { fetchCatalogItems } from '@/data-access/items/items.api'
import { buildCatalogListQuery } from '@/features/browse/browse'
import type { BrowseFilters } from '@/features/browse/browse'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import { useLocale } from '@/lib/i18n/use-locale'

const FIRST_PAGE = 1
export const CATALOG_PAGE_SIZE = 12

export function useCatalogItems(
  filters: BrowseFilters,
): UseInfiniteQueryResult<InfiniteData<ItemsListResponseParsed>> {
  const locale = useLocale()
  return useInfiniteQuery({
    queryKey: [
      ...CATALOG_QUERY_KEY,
      'list',
      locale,
      filters.query,
      filters.categorySlug,
      filters.tagSlug,
      filters.budget,
      filters.sort,
    ],
    queryFn: ({ pageParam }) =>
      fetchCatalogItems(buildCatalogListQuery(filters, pageParam, CATALOG_PAGE_SIZE)),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : null,
  })
}
