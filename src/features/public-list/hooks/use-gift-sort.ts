'use client'

import { useMemo, useState } from 'react'
import type { PublicListItem } from '@/features/public-list/public-list'
import { GiftSorts, sortGifts } from '@/features/public-list/public-list-filters'
import type { Budget, GiftSort } from '@/features/public-list/public-list-filters'

interface SortedGifts {
  sort: GiftSort
  sortedItems: PublicListItem[]
  selectSort: (sort: GiftSort) => void
}

export function useGiftSort(items: readonly PublicListItem[], budget: Budget): SortedGifts {
  const [sort, setSort] = useState<GiftSort>(GiftSorts.LIST_ORDER)
  const sortedItems = useMemo(() => sortGifts(items, sort, budget), [items, sort, budget])
  return { sort, sortedItems, selectSort: setSort }
}
