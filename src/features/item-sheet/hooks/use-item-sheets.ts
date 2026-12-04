'use client'

import { useEffect, useState } from 'react'
import type { PublicListItem } from '@/features/public-list/public-list'

export const ItemSheetKinds = {
  EDIT: 'edit',
  FIX: 'fix',
} as const

type ItemSheetKind = (typeof ItemSheetKinds)[keyof typeof ItemSheetKinds]

interface OpenedSheet {
  kind: ItemSheetKind
  listItemId: string
}

export interface OpenItemSheet {
  kind: ItemSheetKind
  listItem: PublicListItem
}

interface ItemSheets {
  openSheet: OpenItemSheet | null
  open: (kind: ItemSheetKind, listItemId: string) => void
  close: () => void
}

export function useItemSheets(items: readonly PublicListItem[]): ItemSheets {
  const [opened, setOpened] = useState<OpenedSheet | null>(null)
  const listItem = opened === null ? undefined : items.find(({ id }) => id === opened.listItemId)
  const isOpenedItemGone = opened !== null && listItem === undefined
  useEffect(() => {
    if (isOpenedItemGone) setOpened(null)
  }, [isOpenedItemGone])
  return {
    openSheet: opened === null || listItem === undefined ? null : { kind: opened.kind, listItem },
    open: (kind, listItemId) => {
      setOpened({ kind, listItemId })
    },
    close: () => {
      setOpened(null)
    },
  }
}
