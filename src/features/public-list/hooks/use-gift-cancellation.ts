'use client'

import { useState } from 'react'
import type { PublicListItem } from '@/features/public-list/public-list'

interface CancelledGift {
  listItemId: string
  staleItems: readonly PublicListItem[]
  isUnwrapped: boolean
}

export interface GiftCancellation {
  listItem: PublicListItem | null
  open: (listItem: PublicListItem) => void
  close: () => void
  markCancelled: (listItemId: string) => void
  unwrappingId: string | null
  releasedId: string | null
  markUnwrapped: () => void
}

export function useGiftCancellation(items: readonly PublicListItem[]): GiftCancellation {
  const [listItem, setListItem] = useState<PublicListItem | null>(null)
  const [cancelled, setCancelled] = useState<CancelledGift | null>(null)
  return {
    listItem,
    open: setListItem,
    close: () => {
      setListItem(null)
    },
    markCancelled: (listItemId) => {
      setCancelled({ listItemId, staleItems: items, isUnwrapped: false })
    },
    unwrappingId: cancelled === null || cancelled.isUnwrapped ? null : cancelled.listItemId,
    releasedId: cancelled?.staleItems === items ? cancelled.listItemId : null,
    markUnwrapped: () => {
      setCancelled((current) => (current === null ? null : { ...current, isUnwrapped: true }))
    },
  }
}
