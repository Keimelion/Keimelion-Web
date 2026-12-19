'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed } from '@keimelion/sdk/schemas'
import { addCatalogItemToList } from '@/data-access/lists/lists.api'
import { isAlreadyInListError } from '@/features/browse/browse'
import type { AddToListTarget, ItemToAdd } from '@/features/browse/hooks/use-add-to-list'
import { rememberLastUsedList } from '@/features/lists/last-used-list'
import { putGiftInCache, refreshListItems } from '@/features/lists/list-items-cache'
import type { GiftProduct } from '@/features/lists/list-items-cache'

const ONE_OF_EACH = 1

export interface SelectedGift {
  item: ItemToAdd
  product: GiftProduct
}

export interface SelectionToAdd {
  list: AddToListTarget
  gifts: readonly SelectedGift[]
}

export interface SelectionAdded {
  addedCount: number
  alreadyInCount: number
}

export function useAddSelection(
  userId: string,
): UseMutationResult<SelectionAdded, Error, SelectionToAdd> {
  const queryClient = useQueryClient()
  const addOneOfEach = async (
    listId: string,
    { item, product }: SelectedGift,
  ): Promise<boolean> => {
    const listItem = await addUnlessAlreadyIn(listId, item)
    if (listItem === null) return false
    await putGiftInCache(queryClient, listItem, product)
    return true
  }
  return useMutation({
    mutationFn: async ({ list, gifts }: SelectionToAdd) => {
      const outcomes: boolean[] = []
      for (const gift of gifts) {
        outcomes.push(await addOneOfEach(list.id, gift))
      }
      const addedCount = outcomes.filter(Boolean).length
      return { addedCount, alreadyInCount: outcomes.length - addedCount }
    },
    meta: { silent: true },
    onSettled: (_result, _error, { list }) => {
      rememberLastUsedList(userId, list.id)
      void refreshListItems(queryClient, list.id)
    },
  })
}

async function addUnlessAlreadyIn(
  listId: string,
  item: ItemToAdd,
): Promise<ListItemDetailParsed | null> {
  try {
    return await addCatalogItemToList({ listId, item: { ...item, quantityDesired: ONE_OF_EACH } })
  } catch (error) {
    if (!isAlreadyInListError(error)) throw error
    return null
  }
}
