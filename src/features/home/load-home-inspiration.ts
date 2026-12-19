import type {
  InspirationListSummaryParsed,
  OccasionTypesListResponseParsed,
} from '@keimelion/sdk/schemas'
import { unstable_rethrow as rethrowNextControlFlow } from 'next/navigation'
import { fetchOccasionTypesOnServer } from '@/data-access/occasion-types/occasion-types.server-api'
import { fetchInspirationListsOnServer } from '@/data-access/public-lists/public-lists.server-api'
import { HomeInspirationKinds } from '@/features/home/inspiration'
import type { HomeInspiration } from '@/features/home/inspiration'

export async function loadHomeInspiration(): Promise<HomeInspiration> {
  const lists = await fetchInspirationListsOrNone()
  if (lists.length > 0) return { kind: HomeInspirationKinds.LISTS, lists }
  return { kind: HomeInspirationKinds.OCCASIONS, occasionTypes: await fetchOccasionTypesOrNone() }
}

async function fetchInspirationListsOrNone(): Promise<InspirationListSummaryParsed[]> {
  try {
    return await fetchInspirationListsOnServer()
  } catch (error) {
    rethrowNextControlFlow(error)
    console.error('Inspiration lists unavailable, falling back to the occasion cards:', error)
    return []
  }
}

async function fetchOccasionTypesOrNone(): Promise<OccasionTypesListResponseParsed> {
  try {
    return await fetchOccasionTypesOnServer()
  } catch (error) {
    rethrowNextControlFlow(error)
    console.error('Occasion types unavailable, rendering home without inspiration lists:', error)
    return []
  }
}
