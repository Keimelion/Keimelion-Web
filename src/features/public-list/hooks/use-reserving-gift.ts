'use client'

import { useState } from 'react'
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
  const [listItemId, setListItemId] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [openCount, setOpenCount] = useState(0)
  const [justReservedIds, setJustReservedIds] = useState<ReadonlySet<string>>(new Set())
  return {
    listItem: items.find(({ id }) => id === listItemId) ?? null,
    sheetKey: `${listItemId ?? ''}:${String(openCount)}`,
    isOpen,
    justReservedIds,
    open: (listItem) => {
      setListItemId(listItem.id)
      setOpenCount((count) => count + 1)
      setIsOpen(true)
    },
    setIsOpen,
    markReserved: (reservedId) => {
      setJustReservedIds((current) => new Set([...current, reservedId]))
    },
  }
}
