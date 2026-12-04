'use client'

import { FixLinkSheet } from '@/features/item-sheet/components/fix-link-sheet'
import { ItemSheet } from '@/features/item-sheet/components/item-sheet'
import { ItemSheetKinds } from '@/features/item-sheet/hooks/use-item-sheets'
import type { OpenItemSheet } from '@/features/item-sheet/hooks/use-item-sheets'
import { findItemChange } from '@/features/item-sheet/item-changes'
import type { PublicListItem } from '@/features/public-list/public-list'

interface ItemSheetHostProps {
  openSheet: OpenItemSheet | null
  listId: string
  onClose: () => void
  onRemove: (listItem: PublicListItem) => void
}

export function ItemSheetHost({
  openSheet,
  listId,
  onClose,
  onRemove,
}: ItemSheetHostProps): React.JSX.Element | null {
  if (openSheet === null) return null
  const { kind, listItem } = openSheet
  if (kind === ItemSheetKinds.EDIT) {
    return (
      <ItemSheet
        key={listItem.id}
        listItem={listItem}
        listId={listId}
        onClose={onClose}
        onRemove={onRemove}
      />
    )
  }
  const change = findItemChange(listItem)
  if (change === null) return null
  return (
    <FixLinkSheet
      key={listItem.id}
      listItem={listItem}
      change={change}
      listId={listId}
      onClose={onClose}
      onRemove={onRemove}
    />
  )
}
