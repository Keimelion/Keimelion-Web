'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { fetchPublicList } from '@/data-access/public-lists/public-lists.api'
import type { PublicList } from '@/features/public-list/public-list'

const PUBLIC_LIST_QUERY_KEY = ['public-lists'] as const

export function buildPublicListQueryKey(slug: string): readonly string[] {
  return [...PUBLIC_LIST_QUERY_KEY, slug]
}

export function usePublicList(slug: string): UseQueryResult<PublicList> {
  return useQuery({
    queryKey: buildPublicListQueryKey(slug),
    queryFn: () => fetchPublicList(slug),
  })
}
