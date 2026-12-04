'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListItemDetailParsed } from '@keimelion/sdk/schemas'
import { updateListItem } from '@/data-access/list-items/list-items.api'
import { applyListItemChanges, resolveItemErrorId } from '@/features/item-sheet/item-sheet'
import type { ListItemChanges } from '@/features/item-sheet/item-sheet'
import { buildPublicListQueryKey } from '@/features/public-list/hooks/use-public-list'
import type { PublicList, PublicListItem } from '@/features/public-list/public-list'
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
  previousListItem: PublicListItem | null
}

export function useUpdateListItem(
  listSlug: string,
  onUpdated: ((listItem: PublicListItem) => void) | null = null,
): UseMutationResult<ListItemDetailParsed, Error, ListItemUpdate, ListItemUpdateContext> {
  const queryClient = useQueryClient()
  const queryKey = buildPublicListQueryKey(listSlug)
  const mutationKey = [UPDATE_LIST_ITEM_MUTATION_KEY, listSlug]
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
          .getQueryData<PublicList>(queryKey)
          ?.items.find(({ id }) => id === listItem.id) ?? null
      queryClient.setQueryData<PublicList>(queryKey, (currentList) =>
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
        queryClient.setQueryData<PublicList>(queryKey, (currentList) =>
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
  list: PublicList | undefined,
  listItemId: string,
  buildListItem: (currentListItem: PublicListItem) => PublicListItem,
): PublicList | undefined {
  if (list === undefined) return list
  return {
    ...list,
    items: list.items.map((listItem) =>
      listItem.id === listItemId ? buildListItem(listItem) : listItem,
    ),
  }
}
