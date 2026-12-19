'use client'

import { useEffect, useState } from 'react'
import type { PublicListItem } from '@/features/public-list/public-list'

interface EditedItem<ListItem extends PublicListItem> {
  editedItem: ListItem | null
  edit: (listItemId: string) => void
  close: () => void
}

export function useEditedItem<ListItem extends PublicListItem>(
  items: readonly ListItem[],
): EditedItem<ListItem> {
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
