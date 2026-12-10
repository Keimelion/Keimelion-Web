'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed } from '@keimelion/sdk/schemas'
import { updateListItem } from '@/data-access/list-items/list-items.api'
import { applyListItemChanges, resolveItemErrorId } from '@/features/item-sheet/item-sheet'
import type { ListItemChanges } from '@/features/item-sheet/item-sheet'
import type { EditorItems } from '@/features/list-editor/list-editor'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'
import type { EditorItem } from '@/features/list-editor/list-editor'
import type { PublicListItem } from '@/features/public-list/public-list'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

const UPDATE_LIST_ITEM_MUTATION_KEY = 'update-list-item'
const SETTLING_MUTATION_COUNT = 1

interface ListItemUpdate {
  listItem: PublicListItem
  changes: ListItemChanges
}

interface ListItemUpdateContext {
  previousListItem: EditorItem | null
}

export function useUpdateListItem(
  listId: string,
  onUpdated: ((listItem: PublicListItem) => void) | null = null,
): UseMutationResult<ListItemDetailParsed, Error, ListItemUpdate, ListItemUpdateContext> {
  const queryClient = useQueryClient()
  const queryKey = buildListItemsQueryKey(listId)
  const mutationKey = [UPDATE_LIST_ITEM_MUTATION_KEY, listId]
  const isLastUpdate = (): boolean =>
    queryClient.isMutating({ mutationKey }) <= SETTLING_MUTATION_COUNT
  return useMutation({
    mutationKey,
    mutationFn: ({ listItem, changes }: ListItemUpdate) => updateListItem(listItem.id, changes),
    meta: { silent: true },
    onMutate: async ({ listItem, changes }) => {
      await queryClient.cancelQueries({ queryKey })
      const previousListItem =
        queryClient
          .getQueryData<EditorItems>(queryKey)
          ?.items.find(({ id }) => id === listItem.id) ?? null
      queryClient.setQueryData<EditorItems>(queryKey, (currentList) =>
        replaceListItem(currentList, listItem.id, (currentListItem) =>
          applyListItemChanges(currentListItem, changes),
        ),
      )
      return { previousListItem }
    },
    onSuccess: (_updatedListItem, { listItem }) => {
      onUpdated?.(listItem)
    },
    onError: (error, { listItem }, context) => {
      const previousListItem = context?.previousListItem ?? null
      if (isLastUpdate() && previousListItem !== null) {
        queryClient.setQueryData<EditorItems>(queryKey, (currentList) =>
          replaceListItem(currentList, previousListItem.id, () => previousListItem),
        )
      }
      if (isSessionEnded(error)) return
      notifyError({
        title: translate('item_sheet.save_failed', { name: listItem.name }),
        description: translate(resolveItemErrorId(error)),
      })
    },
    onSettled: async () => {
      if (!isLastUpdate()) return
      await queryClient.invalidateQueries({ queryKey })
    },
  })
}

function replaceListItem(
  listItems: EditorItems | undefined,
  listItemId: string,
  buildListItem: (currentListItem: EditorItem) => EditorItem,
): EditorItems | undefined {
  if (listItems === undefined) return listItems
  return {
    ...listItems,
    items: listItems.items.map((listItem) =>
      listItem.id === listItemId ? buildListItem(listItem) : listItem,
    ),
  }
}
