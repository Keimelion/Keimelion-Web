'use client'

import { useState } from 'react'

interface IdentifiedItem {
  id: string
}

export function useArrivedItemIds(items: readonly IdentifiedItem[]): ReadonlySet<string> {
  const [initialItemIds] = useState(() => new Set(items.map(({ id }) => id)))
  return new Set(items.map(({ id }) => id).filter((id) => !initialItemIds.has(id)))
}
