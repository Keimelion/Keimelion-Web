'use client'

import { useEffect, useState } from 'react'
import type { PublicListItem } from '@/features/public-list/public-list'

interface EditedItem {
  editedItem: PublicListItem | null
  edit: (listItemId: string) => void
  close: () => void
}

export function useEditedItem(items: readonly PublicListItem[]): EditedItem {
  const [editedItemId, setEditedItemId] = useState<string | null>(null)
  const editedItem =
    editedItemId === null ? null : (items.find(({ id }) => id === editedItemId) ?? null)
  const isEditedItemGone = editedItemId !== null && editedItem === null
  useEffect(() => {
    if (isEditedItemGone) setEditedItemId(null)
  }, [isEditedItemGone])
  return {
    editedItem,
    edit: setEditedItemId,
    close: () => {
      setEditedItemId(null)
    },
  }
}
