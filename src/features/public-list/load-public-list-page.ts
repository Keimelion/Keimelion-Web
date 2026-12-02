import { ListStatuses } from '@keimelion/sdk/enums'
import type {
  OccasionTypeSummaryParsed,
  OccasionTypesListResponseParsed,
} from '@keimelion/sdk/schemas'
import { cache } from 'react'
import { fetchOccasionTypesOnServer } from '@/data-access/occasion-types/occasion-types.server-api'
import { fetchPublicListOnServer } from '@/data-access/public-lists/public-lists.server-api'
import type { PublicList } from '@/features/public-list/public-list'

export interface LoadedPublicList {
  list: PublicList
  occasion: OccasionTypeSummaryParsed | null
}

export const loadPublicListPage = cache(async (slug: string): Promise<LoadedPublicList | null> => {
  const [list, occasionTypes] = await Promise.all([
    fetchPublicListOnServer(slug),
    fetchOccasionTypesOrNone(),
  ])
  if (list === null || list.listStatus === ListStatuses.DELETED) return null
  return {
    list,
    occasion: occasionTypes.find(({ id }) => id === list.occasionTypeId) ?? null,
  }
})

async function fetchOccasionTypesOrNone(): Promise<OccasionTypesListResponseParsed> {
  try {
    return await fetchOccasionTypesOnServer()
  } catch (error) {
    console.error('Occasion types unavailable, rendering the list without its occasion:', error)
    return []
  }
}
