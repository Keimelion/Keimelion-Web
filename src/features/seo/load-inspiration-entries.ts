import { unstable_rethrow as rethrowNextControlFlow } from 'next/navigation'
import { fetchInspirationListsOnServer } from '@/data-access/public-lists/public-lists.server-api'
import type { InspirationEntry } from '@/features/seo/seo'

export async function loadInspirationEntries(): Promise<InspirationEntry[]> {
  try {
    const lists = await fetchInspirationListsOnServer()
    return lists.map(({ slug, updatedAt }) => ({ slug, updatedAt }))
  } catch (error) {
    rethrowNextControlFlow(error)
    console.error('Inspiration lists unavailable, leaving them out of the sitemap:', error)
    return []
  }
}
