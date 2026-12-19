'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { fetchCatalogTags } from '@/data-access/items/items.api'
import type { CatalogTag } from '@/features/browse/browse'
import { CATALOG_TAGS_QUERY_KEY } from '@/features/browse/browse-query-keys'
import { useLocale } from '@/lib/i18n/use-locale'

export function useCatalogTags(): UseQueryResult<CatalogTag[]> {
  const locale = useLocale()
  return useQuery({
    queryKey: [...CATALOG_TAGS_QUERY_KEY, locale],
    queryFn: fetchCatalogTags,
  })
}
