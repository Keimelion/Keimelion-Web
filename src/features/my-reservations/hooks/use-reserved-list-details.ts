'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { usePublicList } from '@/features/public-list/hooks/use-public-list'
import type { PublicListItem } from '@/features/public-list/public-list'

export interface ReservedListDetails {
  occasion: OccasionTypeSummaryParsed | null
  findListItem: (listItemId: string) => PublicListItem | null
}

export function useReservedListDetails(listSlug: string): ReservedListDetails {
  const publicListQuery = usePublicList(listSlug)
  const occasionTypesQuery = useOccasionTypes()
  const list = publicListQuery.data ?? null
  const occasionTypeId = list?.occasionTypeId ?? null
  return {
    occasion: occasionTypesQuery.data?.find(({ id }) => id === occasionTypeId) ?? null,
    findListItem: (listItemId) => list?.items.find(({ id }) => id === listItemId) ?? null,
  }
}
