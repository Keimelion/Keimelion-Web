'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { fetchOccasionTypes } from '@/data-access/occasion-types/occasion-types.api'
import { useLocale } from '@/lib/i18n/use-locale'

const OCCASION_TYPES_QUERY_KEY = ['occasion-types'] as const

export function useOccasionTypes(): UseQueryResult<OccasionTypesListResponseParsed> {
  const locale = useLocale()
  return useQuery({
    queryKey: [...OCCASION_TYPES_QUERY_KEY, locale],
    queryFn: fetchOccasionTypes,
    staleTime: Infinity,
    placeholderData: keepPreviousData,
  })
}
