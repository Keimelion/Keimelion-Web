'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { fetchCatalogItems } from '@/data-access/items/items.api'
import { buildCatalogListQuery } from '@/features/browse/browse'
import type { BrowseFilters } from '@/features/browse/browse'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'

const FIRST_PAGE = 1
const SINGLE_ITEM = 1

export function useCatalogCount(filters: BrowseFilters): UseQueryResult<number> {
  return useQuery({
    queryKey: [...CATALOG_QUERY_KEY, 'count', filters.query, filters.categorySlug, filters.tagSlug],
    queryFn: async () => {
      const { pagination } = await fetchCatalogItems(
        buildCatalogListQuery(filters, FIRST_PAGE, SINGLE_ITEM),
      )
      return pagination.total
    },
    placeholderData: keepPreviousData,
  })
}
