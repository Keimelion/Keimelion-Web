'use client'

import { skipToken, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { fetchCatalogItem } from '@/data-access/items/items.api'
import type { CatalogItem } from '@/features/browse/browse'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import { useLocale } from '@/lib/i18n/use-locale'

const CATALOG_ITEM_QUERY_KEY = [...CATALOG_QUERY_KEY, 'detail'] as const

export function useCatalogItem(itemId: string | null): UseQueryResult<CatalogItem> {
  const locale = useLocale()
  return useQuery({
    queryKey:
      itemId === null
        ? [...CATALOG_ITEM_QUERY_KEY, null]
        : [...CATALOG_ITEM_QUERY_KEY, itemId, locale],
    queryFn: itemId === null ? skipToken : () => fetchCatalogItem(itemId),
  })
}
