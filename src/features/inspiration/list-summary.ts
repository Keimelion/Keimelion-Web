import { getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { getBudget } from '@/features/public-list/public-list-filters'

export const LOW_BUDGET_LIMIT = 30
export const HIGH_BUDGET_LIMIT = 80

export interface BudgetCounts {
  currency: string
  low: number
  medium: number
  high: number
}

export function countBudgets(items: readonly PublicListItem[]): BudgetCounts {
  const { currency } = getBudget(items)
  const amounts = items
    .map(getCheapestPrice)
    .filter((price) => price !== null)
    .filter((price) => price.currency === currency)
    .map(({ amount }) => amount)
  const low = amounts.filter((amount) => amount < LOW_BUDGET_LIMIT).length
  const high = amounts.filter((amount) => amount > HIGH_BUDGET_LIMIT).length
  return { currency, low, medium: amounts.length - low - high, high }
}
