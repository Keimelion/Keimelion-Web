'use client'

import { useMemo, useState } from 'react'
import { filterGifts, getBudget, GiftFilters } from '@/features/public-list/public-list-filters'
import type { Budget } from '@/features/public-list/public-list-filters'
import type { PublicListItem } from '@/features/public-list/public-list'

interface GiftFilter {
  filter: string
  budget: Budget
  visibleItems: PublicListItem[]
  selectFilter: (filter: string) => void
  showAll: () => void
}

export function useGiftFilter(items: readonly PublicListItem[]): GiftFilter {
  const [filter, setFilter] = useState<string>(GiftFilters.ALL)
  const budget = useMemo(() => getBudget(items), [items])
  const visibleItems = useMemo(() => filterGifts(items, filter, budget), [items, filter, budget])
  return {
    filter,
    budget,
    visibleItems,
    selectFilter: setFilter,
    showAll: () => {
      setFilter(GiftFilters.ALL)
    },
  }
}
