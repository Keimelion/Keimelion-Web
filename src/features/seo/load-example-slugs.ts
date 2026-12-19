import { unstable_rethrow as rethrowNextControlFlow } from 'next/navigation'
import { fetchInspirationListsOnServer } from '@/data-access/public-lists/public-lists.server-api'

export async function loadExampleSlugs(): Promise<string[]> {
  try {
    const examples = await fetchInspirationListsOnServer()
    return examples.map((example) => example.slug)
  } catch (error) {
    rethrowNextControlFlow(error)
    console.error('Inspiration lists unavailable, leaving the examples out of the sitemap:', error)
    return []
  }
}
