import type { InspirationListSummaryParsed } from '@keimelion/sdk/schemas'
import { fetchInspirationListsOnServer } from '@/data-access/public-lists/public-lists.server-api'
import { unstable_rethrow as rethrowNextControlFlow } from 'next/navigation'

export async function loadOtherExamples(slug: string): Promise<InspirationListSummaryParsed[]> {
  try {
    const examples = await fetchInspirationListsOnServer()
    return examples.filter((example) => example.slug !== slug)
  } catch (error) {
    rethrowNextControlFlow(error)
    console.error('Inspiration lists unavailable, showing the example alone:', error)
    return []
  }
}
