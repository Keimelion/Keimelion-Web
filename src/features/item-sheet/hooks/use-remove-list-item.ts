'use client'

import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query'
import type { Mutation } from '@tanstack/react-query'
import { useMemo } from 'react'
import { deleteListItem } from '@/data-access/list-items/list-items.api'
import {
  isListItemGone,
  ItemRemovalUndoneError,
  resolveItemErrorId,
} from '@/features/item-sheet/item-sheet'
import { CATALOG_QUERY_KEY } from '@/features/browse/browse-query-keys'
import type { EditorItems } from '@/features/list-editor/list-editor'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'
import type { PublicListItem } from '@/features/public-list/public-list'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'
import { notifyWithUndo } from '@/lib/notify-with-undo'

const REMOVE_LIST_ITEM_MUTATION_KEY = 'remove-list-item'

export function useRemoveListItem(listId: string): (listItem: PublicListItem) => void {
  const queryClient = useQueryClient()
  const queryKey = buildListItemsQueryKey(listId)
  const mutationKey = buildRemoveMutationKey(listId)

  const dropFromList = async (listItemId: string): Promise<void> => {
    queryClient.setQueryData<EditorItems>(queryKey, (listItems) =>
      listItems === undefined
        ? listItems
        : { ...listItems, items: listItems.items.filter(({ id }) => id !== listItemId) },
    )
    void queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY })
    await queryClient.invalidateQueries({ queryKey })
  }

  const mutation = useMutation({
    mutationKey,
    networkMode: 'always',
    meta: { silent: true },
    mutationFn: async (listItem: PublicListItem) => {
      await waitForUndoWindow(listItem)
      await deleteListItem(listItem.id)
    },
    onSuccess: (_result, listItem) => dropFromList(listItem.id),
    onError: async (error, listItem) => {
      if (error instanceof ItemRemovalUndoneError || isSessionEnded(error)) return
      if (isListItemGone(error)) {
        await dropFromList(listItem.id)
        return
      }
      notifyError({
        title: translate('item_sheet.remove_failed', { name: listItem.name }),
        description: translate(resolveItemErrorId(error)),
      })
    },
  })

  return (listItem) => {
    const pendingRemovalCount = queryClient.isMutating({
      mutationKey,
      predicate: (pendingMutation) => readListItemId(pendingMutation) === listItem.id,
    })
    if (pendingRemovalCount > 0) return
    mutation.mutate(listItem)
  }
}

export function useVisibleListItems<ListItem extends PublicListItem>(
  listId: string,
  items: readonly ListItem[] | undefined,
): readonly ListItem[] | undefined {
  const removingIds = useRemovingListItemIds(listId)
  return useMemo(() => items?.filter(({ id }) => !removingIds.has(id)), [items, removingIds])
}

function useRemovingListItemIds(listId: string): ReadonlySet<string> {
  const removingIdList = useMutationState({
    filters: { mutationKey: buildRemoveMutationKey(listId), status: 'pending' },
    select: readListItemId,
  })
  return useMemo(() => new Set(removingIdList), [removingIdList])
}

function buildRemoveMutationKey(listId: string): readonly string[] {
  return [REMOVE_LIST_ITEM_MUTATION_KEY, listId]
}

function waitForUndoWindow(listItem: PublicListItem): Promise<void> {
  return new Promise((resolve, reject) => {
    notifyWithUndo({
      message: translate('item_sheet.removed', { name: listItem.name }),
      onCommit: resolve,
      onUndo: () => {
        reject(new ItemRemovalUndoneError())
      },
    })
  })
}

function readListItemId(mutation: Mutation<unknown, unknown>): string {
  return (mutation.state.variables as PublicListItem).id
}
