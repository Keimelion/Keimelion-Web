import { getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'

export interface PriceRange {
  min: number
  max: number
  currency: string
}

export function getPriceRange(items: readonly PublicListItem[]): PriceRange | null {
  const prices = items.map(getCheapestPrice).filter((price) => price !== null)
  const currency = prices[0]?.currency
  if (currency === undefined) return null
  const amounts = prices.filter((price) => price.currency === currency).map(({ amount }) => amount)
  return { min: Math.min(...amounts), max: Math.max(...amounts), currency }
}
