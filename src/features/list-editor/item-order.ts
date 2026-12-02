import { sortOrderSchema } from '@keimelion/sdk/schemas'

export const SORT_ORDER_STEP = 1024

export const MAX_SORT_ORDER = sortOrderSchema.maxValue ?? Number.MAX_SAFE_INTEGER

interface SortableItem {
  id: string
  sortOrder: number | null
}

export interface SortOrderUpdate {
  id: string
  sortOrder: number
}

export function computeSortOrderUpdates(
  orderedItems: readonly SortableItem[],
  movedItemId: string,
): SortOrderUpdate[] {
  const movedIndex = orderedItems.findIndex(({ id }) => id === movedItemId)
  if (movedIndex === -1) return []
  const sortOrderBetweenNeighbours = findSortOrderBetweenNeighbours(orderedItems, movedIndex)
  if (sortOrderBetweenNeighbours === null) return renumberSortOrders(orderedItems)
  return [{ id: movedItemId, sortOrder: sortOrderBetweenNeighbours }]
}

export function applySortOrderUpdates<TItem extends SortableItem>(
  items: readonly TItem[],
  updates: readonly SortOrderUpdate[],
): TItem[] {
  const sortOrderById = new Map(updates.map(({ id, sortOrder }) => [id, sortOrder]))
  return items.map((item) => {
    const sortOrder = sortOrderById.get(item.id)
    return sortOrder === undefined ? item : { ...item, sortOrder }
  })
}

function findSortOrderBetweenNeighbours(
  orderedItems: readonly SortableItem[],
  movedIndex: number,
): number | null {
  const otherSortOrders = orderedItems
    .filter((_item, position) => position !== movedIndex)
    .map(({ sortOrder }) => sortOrder)
  if (!isStrictlyIncreasing(otherSortOrders)) return null
  const previous = orderedItems[movedIndex - 1]?.sortOrder ?? null
  const next = orderedItems[movedIndex + 1]?.sortOrder ?? null
  const lowerBound = previous ?? -1
  if (next === null) return findSortOrderAtTheEnd(lowerBound)
  if (next - lowerBound < 2) return null
  if (previous === null) return Math.max(Math.floor(next / 2), next - SORT_ORDER_STEP)
  return previous + Math.floor((next - previous) / 2)
}

function findSortOrderAtTheEnd(lowerBound: number): number | null {
  const upperBound = MAX_SORT_ORDER + 1
  if (upperBound - lowerBound < 2) return null
  return Math.min(
    lowerBound + SORT_ORDER_STEP,
    lowerBound + Math.floor((upperBound - lowerBound) / 2),
  )
}

function isStrictlyIncreasing(sortOrders: readonly (number | null)[]): boolean {
  return sortOrders.every((sortOrder, position) => {
    if (sortOrder === null) return false
    const previous = sortOrders[position - 1]
    return previous === undefined || (previous !== null && previous < sortOrder)
  })
}

function renumberSortOrders(orderedItems: readonly SortableItem[]): SortOrderUpdate[] {
  const step = Math.max(
    1,
    Math.min(SORT_ORDER_STEP, Math.floor(MAX_SORT_ORDER / (orderedItems.length + 1))),
  )
  return orderedItems.flatMap((item, position) => {
    const sortOrder = (position + 1) * step
    return item.sortOrder === sortOrder ? [] : [{ id: item.id, sortOrder }]
  })
}
