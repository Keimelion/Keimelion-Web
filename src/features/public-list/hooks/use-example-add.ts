'use client'

import { useEffect, useRef, useState } from 'react'
import { useAddItemIdParam } from '@/features/browse/hooks/use-add-item-id-param'
import type { PublicListItem } from '@/features/public-list/public-list'

export interface ExampleAddState {
  listItem: PublicListItem | null
  open: (listItem: PublicListItem) => void
  close: () => void
}

export function useExampleAdd(items: readonly PublicListItem[]): ExampleAddState {
  const [listItem, setListItem] = useState<PublicListItem | null>(null)
  const addItemId = useAddItemIdParam()
  const resumedItemId = useRef<string | null>(null)

  useEffect(() => {
    if (addItemId === null || resumedItemId.current === addItemId) return
    resumedItemId.current = addItemId
    const resumedItem = items.find(({ id }) => id === addItemId)
    if (resumedItem !== undefined) setListItem(resumedItem)
  }, [addItemId, items])

  return {
    listItem,
    open: setListItem,
    close: () => {
      setListItem(null)
    },
  }
}
