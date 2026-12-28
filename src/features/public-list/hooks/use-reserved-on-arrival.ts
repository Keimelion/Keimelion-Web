'use client'

import { useState } from 'react'
import { isItemReserved } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'

export function useReservedOnArrival(items: readonly PublicListItem[]): ReadonlySet<string> {
  const [reservedIds] = useState(() => new Set(items.filter(isItemReserved).map(({ id }) => id)))
  return reservedIds
}
