'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { addCatalogItemToList } from '@/data-access/lists/lists.api'
import { isAlreadyInListError } from '@/features/browse/browse'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import type { AddToListTarget, ItemToAdd } from '@/features/browse/hooks/use-add-to-list'
import { rememberLastUsedList } from '@/features/lists/last-used-list'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'

const ONE_OF_EACH = 1

export interface SelectionToAdd {
  list: AddToListTarget
  items: readonly ItemToAdd[]
}

export interface SelectionAdded {
  addedCount: number
  alreadyInCount: number
}

export function useAddSelection(
  userId: string,
): UseMutationResult<SelectionAdded, Error, SelectionToAdd> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ list, items }: SelectionToAdd) => {
      const outcomes: boolean[] = []
      for (const item of items) {
        outcomes.push(await addOneOfEach(list.id, item))
      }
      const addedCount = outcomes.filter(Boolean).length
      return { addedCount, alreadyInCount: outcomes.length - addedCount }
    },
    meta: { silent: true },
    onSettled: async (_result, _error, { list }) => {
      rememberLastUsedList(userId, list.id)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: buildListItemsQueryKey(list.id) }),
        queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY }),
      ])
    },
  })
}

async function addOneOfEach(listId: string, item: ItemToAdd): Promise<boolean> {
  try {
    await addCatalogItemToList({ listId, item: { ...item, quantityDesired: ONE_OF_EACH } })
    return true
  } catch (error) {
    if (!isAlreadyInListError(error)) throw error
    return false
  }
}
