import { DEFAULT_DISPLAY_CURRENCY } from '@keimelion/sdk/schemas'
import { getCheapestPrice, isItemReserved } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'

export const GiftFilters = {
  ALL: 'all',
  AVAILABLE: 'available',
  UNDER_BUDGET: 'under-budget',
  FROM_BUDGET: 'from-budget',
} as const

export type GiftFilter = (typeof GiftFilters)[keyof typeof GiftFilters]

export const GiftSorts = {
  LIST_ORDER: 'list-order',
  PRICE_ASCENDING: 'price-ascending',
  PRICE_DESCENDING: 'price-descending',
} as const

export type GiftSort = (typeof GiftSorts)[keyof typeof GiftSorts]

export const ALL_GIFTS_COLOR_CLASS_NAME = 'bg-surface dark:bg-sunken'

const BUDGET_LIMIT = 50

const MIN_FILTERED_GIFTS = 4

const PRICE_FILTERS: ReadonlySet<GiftFilter> = new Set([
  GiftFilters.UNDER_BUDGET,
  GiftFilters.FROM_BUDGET,
])

const CATEGORY_FILTER_PREFIX = 'category:'
const MAX_CATEGORY_FILTERS = 5

interface CategoryCount {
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

export function getFilterChoices(items: readonly PublicListItem[], budget: Budget): GiftFilter[] {
  if (items.length < MIN_FILTERED_GIFTS) return []
  return Object.values(GiftFilters).filter(
    (filter) => !PRICE_FILTERS.has(filter) || filterGifts(items, filter, budget).length > 0,
  )
}

interface SortGiftsInput {
  items: readonly PublicListItem[]
  sort: GiftSort
  budget: Budget
  lastIds: ReadonlySet<string>
}

export function sortGifts({ items, sort, budget, lastIds }: SortGiftsInput): PublicListItem[] {
  if (sort === GiftSorts.LIST_ORDER) {
    return [
      ...items.filter(({ id }) => !lastIds.has(id)),
      ...items.filter(({ id }) => lastIds.has(id)),
    ]
  }
  const direction = sort === GiftSorts.PRICE_ASCENDING ? 1 : -1
  const pricedGifts = items.flatMap((listItem) => {
    const amount = readBudgetAmount(listItem, budget)
    return amount === null ? [] : [{ listItem, amount }]
  })
  return [
    ...pricedGifts
      .sort((first, second) => (first.amount - second.amount) * direction)
      .map(({ listItem }) => listItem),
    ...items.filter((listItem) => readBudgetAmount(listItem, budget) === null),
  ]
}

function matchesFilter(listItem: PublicListItem, filter: string, budget: Budget): boolean {
  switch (filter) {
    case GiftFilters.ALL:
      return true
    case GiftFilters.AVAILABLE:
      return !isItemReserved(listItem)
    case GiftFilters.UNDER_BUDGET:
      return isUnderBudget(listItem, budget)
    case GiftFilters.FROM_BUDGET:
      return isFromBudget(listItem, budget)
    default:
      return isInCategory(listItem, filter)
  }
}

function isUnderBudget(listItem: PublicListItem, budget: Budget): boolean {
  const amount = readBudgetAmount(listItem, budget)
  return amount !== null && amount < budget.limit
}

function isFromBudget(listItem: PublicListItem, budget: Budget): boolean {
  const amount = readBudgetAmount(listItem, budget)
  return amount !== null && amount >= budget.limit
}

function readBudgetAmount(listItem: PublicListItem, budget: Budget): number | null {
  const price = getCheapestPrice(listItem)
  return price?.currency === budget.currency ? price.amount : null
}

function isInCategory(listItem: PublicListItem, filter: string): boolean {
  return listItem.item.categories.some(({ id }) => `${CATEGORY_FILTER_PREFIX}${id}` === filter)
}
