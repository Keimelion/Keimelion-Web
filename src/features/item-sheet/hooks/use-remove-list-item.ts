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
import { buildPublicListQueryKey } from '@/features/public-list/hooks/use-public-list'
import type { PublicList, PublicListItem } from '@/features/public-list/public-list'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'
import { notifyWithUndo } from '@/lib/notify-with-undo'

const REMOVE_LIST_ITEM_MUTATION_KEY = 'remove-list-item'

export function useRemoveListItem(listSlug: string): (listItem: PublicListItem) => void {
  const queryClient = useQueryClient()
  const queryKey = buildPublicListQueryKey(listSlug)
  const mutationKey = buildRemoveMutationKey(listSlug)

  const dropFromList = async (listItemId: string): Promise<void> => {
    queryClient.setQueryData<PublicList>(queryKey, (list) =>
      list === undefined
        ? list
        : { ...list, items: list.items.filter(({ id }) => id !== listItemId) },
    )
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

export function useVisibleListItems(
  listSlug: string,
  items: readonly PublicListItem[] | undefined,
): readonly PublicListItem[] | undefined {
  const removingIds = useRemovingListItemIds(listSlug)
  return useMemo(() => items?.filter(({ id }) => !removingIds.has(id)), [items, removingIds])
}

function useRemovingListItemIds(listSlug: string): ReadonlySet<string> {
  const removingIdList = useMutationState({
    filters: { mutationKey: buildRemoveMutationKey(listSlug), status: 'pending' },
    select: readListItemId,
  })
  return useMemo(() => new Set(removingIdList), [removingIdList])
}

function buildRemoveMutationKey(listSlug: string): readonly string[] {
  return [REMOVE_LIST_ITEM_MUTATION_KEY, listSlug]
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
