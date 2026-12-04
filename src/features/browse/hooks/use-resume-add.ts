'use client'

import { useEffect, useRef } from 'react'
import { useAddItemIdParam } from '@/features/browse/hooks/use-add-item-id-param'
import { useCatalogItem } from '@/features/browse/hooks/use-catalog-item'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'

export function useResumeAdd({ openAdd }: ProductSheetState): void {
  const addItemId = useAddItemIdParam()
  const itemQuery = useCatalogItem(addItemId)
  const resumedItemId = useRef<string | null>(null)
  const item = itemQuery.data

  useEffect(() => {
    if (item === undefined || resumedItemId.current === item.id) return
    resumedItemId.current = item.id
    openAdd(item)
  }, [item, openAdd])
}
