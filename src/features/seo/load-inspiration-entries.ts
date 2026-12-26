import { getOccasionSlug } from '@/features/inspiration/inspiration'
import { loadInspirationListsOrNone } from '@/features/inspiration/load-inspiration'
import type { InspirationEntry } from '@/features/seo/seo'

export async function loadInspirationEntries(): Promise<InspirationEntry[]> {
  const lists = await loadInspirationListsOrNone()
  return lists.map((list) => ({
    slug: list.slug,
    language: list.language,
    occasionSlug: getOccasionSlug(list),
    updatedAt: list.updatedAt,
  }))
}
