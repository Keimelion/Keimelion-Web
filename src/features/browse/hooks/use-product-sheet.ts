'use client'

import { useState } from 'react'
import type { CatalogItem } from '@/features/browse/browse'

export const ProductSheetViews = {
  DETAILS: 'details',
  ADD: 'add',
} as const

export type ProductSheetView = (typeof ProductSheetViews)[keyof typeof ProductSheetViews]

export interface ProductSheetTarget {
  item: CatalogItem
  view: ProductSheetView
}

export interface ProductSheetState {
  target: ProductSheetTarget | null
  openDetails: (item: CatalogItem) => void
  openAdd: (item: CatalogItem) => void
  close: () => void
  addedItemIds: ReadonlySet<string>
  confirmAdded: (itemId: string) => void
}

export function useProductSheet(): ProductSheetState {
  const [target, setTarget] = useState<ProductSheetTarget | null>(null)
  const [addedItemIds, setAddedItemIds] = useState<ReadonlySet<string>>(new Set())
  return {
    target,
    openDetails: (item) => {
      setTarget({ item, view: ProductSheetViews.DETAILS })
    },
    openAdd: (item) => {
      setTarget({ item, view: ProductSheetViews.ADD })
    },
    close: () => {
      setTarget(null)
    },
    addedItemIds,
    confirmAdded: (itemId) => {
      setAddedItemIds((previous) => new Set([...previous, itemId]))
      setTarget(null)
    },
  }
}
