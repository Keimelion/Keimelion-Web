import { filterByLocale } from '@/features/inspiration/inspiration'
import type { InspirationList } from '@/features/inspiration/inspiration'
import { loadInspirationListsOrNone } from '@/features/inspiration/load-inspiration'
import { getRequestLocale } from '@/lib/i18n/server-translate'

const MAX_LATEST_LISTS = 4

export async function loadLatestLists(): Promise<InspirationList[]> {
  const [locale, lists] = await Promise.all([getRequestLocale(), loadInspirationListsOrNone()])
  return filterByLocale(lists, locale).slice(0, MAX_LATEST_LISTS)
}
