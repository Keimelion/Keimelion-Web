import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { unstable_rethrow as rethrowNextControlFlow } from 'next/navigation'
import { fetchOccasionTypesOnServer } from '@/data-access/occasion-types/occasion-types.server-api'

export async function loadHomeOccasionTypes(): Promise<OccasionTypesListResponseParsed> {
  try {
    return await fetchOccasionTypesOnServer()
  } catch (error) {
    rethrowNextControlFlow(error)
    console.error('Occasion types unavailable, rendering home without inspiration lists:', error)
    return []
  }
}
