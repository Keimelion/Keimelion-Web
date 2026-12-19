'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import type { CategoryTreeNodeParsed } from '@keimelion/sdk/schemas'
import { fetchCategories } from '@/data-access/categories/categories.api'
import { useLocale } from '@/lib/i18n/use-locale'

const CATEGORIES_QUERY_KEY = ['categories'] as const

export function useCategories(): UseQueryResult<CategoryTreeNodeParsed[]> {
  const locale = useLocale()
  return useQuery({
    queryKey: [...CATEGORIES_QUERY_KEY, locale],
    queryFn: fetchCategories,
    staleTime: Infinity,
    placeholderData: keepPreviousData,
  })
}
