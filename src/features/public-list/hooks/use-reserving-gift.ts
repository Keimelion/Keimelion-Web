'use client'

import { useMemo, useState } from 'react'
import type { PublicListItem } from '@/features/public-list/public-list'

interface ReservingGift {
  listItem: PublicListItem | null
  sheetKey: string
  isOpen: boolean
  justReservedIds: ReadonlySet<string>
  open: (listItem: PublicListItem) => void
  setIsOpen: (isOpen: boolean) => void
  markReserved: (listItemId: string) => void
}

export function useReservingGift(items: readonly PublicListItem[]): ReservingGift {
  const [openedItem, setOpenedItem] = useState<PublicListItem | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [openCount, setOpenCount] = useState(0)
  const [reservedIds, setReservedIds] = useState<ReadonlySet<string>>(new Set())
  const justReservedIds = useMemo(() => keepListedIds(reservedIds, items), [reservedIds, items])
  return {
    listItem: items.find(({ id }) => id === openedItem?.id) ?? openedItem,
    sheetKey: `${openedItem?.id ?? ''}:${String(openCount)}`,
    isOpen,
    justReservedIds,
    open: (listItem) => {
      setOpenedItem(listItem)
      setOpenCount((count) => count + 1)
      setIsOpen(true)
    },
    setIsOpen,
    markReserved: (reservedId) => {
      setReservedIds((current) => new Set([...keepListedIds(current, items), reservedId]))
    },
  }
}

function keepListedIds(
  ids: ReadonlySet<string>,
  items: readonly PublicListItem[],
): ReadonlySet<string> {
  const listedIds = new Set(items.map(({ id }) => id))
  return new Set([...ids].filter((id) => listedIds.has(id)))
}
