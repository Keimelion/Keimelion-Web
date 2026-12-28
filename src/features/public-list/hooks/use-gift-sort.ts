'use client'

import { useMemo, useState } from 'react'
import type { PublicListItem } from '@/features/public-list/public-list'
import { GiftSorts, sortGifts } from '@/features/public-list/public-list-filters'
import type { Budget, GiftSort } from '@/features/public-list/public-list-filters'

interface GiftSortInput {
  items: readonly PublicListItem[]
  budget: Budget
  lastIds: ReadonlySet<string>
}

interface SortedGifts {
  sort: GiftSort
  sortedItems: PublicListItem[]
  selectSort: (sort: GiftSort) => void
}

export function useGiftSort({ items, budget, lastIds }: GiftSortInput): SortedGifts {
  const [sort, setSort] = useState<GiftSort>(GiftSorts.LIST_ORDER)
  const sortedItems = useMemo(
    () => sortGifts({ items, sort, budget, lastIds }),
    [items, sort, budget, lastIds],
  )
  return { sort, sortedItems, selectSort: setSort }
}
