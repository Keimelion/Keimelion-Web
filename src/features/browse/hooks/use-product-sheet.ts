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
}

export function useProductSheet(): ProductSheetState {
  const [target, setTarget] = useState<ProductSheetTarget | null>(null)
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
  }
}
