import { DEFAULT_DISPLAY_CURRENCY } from '@keimelion/sdk/schemas'
import { getCheapestPrice, isItemReserved } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'

export const GiftFilters = {
  ALL: 'all',
  AVAILABLE: 'available',
  UNDER_BUDGET: 'under-budget',
} as const

export const BUDGET_LIMIT = 50

const CATEGORY_FILTER_PREFIX = 'category:'
const MAX_CATEGORY_FILTERS = 5

export interface CategoryCount {
  filter: string
  name: string
  count: number
}

export interface Budget {
  limit: number
  currency: string
}

export function getBudget(items: readonly PublicListItem[]): Budget {
  const firstPrice = items.map(getCheapestPrice).find((price) => price !== null) ?? null
  return { limit: BUDGET_LIMIT, currency: firstPrice?.currency ?? DEFAULT_DISPLAY_CURRENCY }
}

export function countCategories(items: readonly PublicListItem[]): CategoryCount[] {
  const countsById = new Map<string, CategoryCount>()
  items
    .flatMap((listItem) => listItem.item.categories)
    .forEach(({ id, name }) => {
      const counted = countsById.get(id)
      countsById.set(id, {
        filter: `${CATEGORY_FILTER_PREFIX}${id}`,
        name,
        count: (counted?.count ?? 0) + 1,
      })
    })
  return [...countsById.values()]
    .sort((first, second) => second.count - first.count || first.name.localeCompare(second.name))
    .slice(0, MAX_CATEGORY_FILTERS)
}

export function filterGifts(
  items: readonly PublicListItem[],
  filter: string,
  budget: Budget,
): PublicListItem[] {
  return items.filter((listItem) => matchesFilter(listItem, filter, budget))
}

function matchesFilter(listItem: PublicListItem, filter: string, budget: Budget): boolean {
  switch (filter) {
    case GiftFilters.ALL:
      return true
    case GiftFilters.AVAILABLE:
      return !isItemReserved(listItem)
    case GiftFilters.UNDER_BUDGET:
      return isUnderBudget(listItem, budget)
    default:
      return isInCategory(listItem, filter)
  }
}

function isUnderBudget(listItem: PublicListItem, budget: Budget): boolean {
  const price = getCheapestPrice(listItem)
  return price !== null && price.currency === budget.currency && price.amount < budget.limit
}

function isInCategory(listItem: PublicListItem, filter: string): boolean {
  return listItem.item.categories.some(({ id }) => `${CATEGORY_FILTER_PREFIX}${id}` === filter)
}
