import { unstable_rethrow as rethrowNextControlFlow } from 'next/navigation'
import { fetchInspirationListsOnServer } from '@/data-access/public-lists/public-lists.server-api'
import type { InspirationList } from '@/features/inspiration/inspiration'

export async function loadInspirationListsOrNone(): Promise<InspirationList[]> {
  try {
    return await fetchInspirationListsOnServer()
  } catch (error) {
    rethrowNextControlFlow(error)
    console.error('Inspiration lists unavailable, rendering the page without them:', error)
    return []
  }
}
