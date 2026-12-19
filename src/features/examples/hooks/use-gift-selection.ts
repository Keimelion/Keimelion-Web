'use client'

import { useState } from 'react'
import { SELECTED_GIFTS_PARAM } from '@/lib/app-paths'
import { useConsumedSearchParam } from '@/lib/use-consumed-search-param'

const SELECTED_GIFTS_SEPARATOR = ','

export interface GiftSelection {
  isSelecting: boolean
  selectedIds: ReadonlySet<string>
  start: (listItemId: string | null) => void
  toggle: (listItemId: string) => void
  selectAll: () => void
  stop: () => void
}

export function useGiftSelection(listItemIds: readonly string[]): GiftSelection {
  const resumedParam = useConsumedSearchParam(SELECTED_GIFTS_PARAM)
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string> | null>(() =>
    resumedParam === null ? null : readResumedIds(resumedParam, listItemIds),
  )
  return {
    isSelecting: selectedIds !== null,
    selectedIds: selectedIds ?? new Set(),
    start: (listItemId) => {
      setSelectedIds(new Set(listItemId === null ? [] : [listItemId]))
    },
    toggle: (listItemId) => {
      setSelectedIds((current) => {
        const next = new Set(current ?? [])
        if (next.has(listItemId)) {
          next.delete(listItemId)
          return next
        }
        next.add(listItemId)
        return next
      })
    },
    selectAll: () => {
      setSelectedIds(new Set(listItemIds))
    },
    stop: () => {
      setSelectedIds(null)
    },
  }
}

function readResumedIds(param: string, listItemIds: readonly string[]): ReadonlySet<string> {
  const known = new Set(listItemIds)
  return new Set(param.split(SELECTED_GIFTS_SEPARATOR).filter((id) => known.has(id)))
}
