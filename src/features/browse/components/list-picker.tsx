'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  DEFAULT_QUANTITY_DESIRED,
  filterAddableLists,
  isAlreadyInListError,
  resolveAddToListErrorId,
} from '@/features/browse/browse'
import { useAddToList } from '@/features/browse/hooks/use-add-to-list'
import type { AddToListTarget, ItemToAdd } from '@/features/browse/hooks/use-add-to-list'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import type { GiftProduct } from '@/features/lists/list-items-cache'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ListChoice } from './list-choice'
import { NewListInline } from './new-list-inline'
import { PickerError } from './picker-error'
import { PickerSkeleton } from './picker-skeleton'

interface ListPickerProps {
  item: ItemToAdd
  product: GiftProduct
  userId: string
  onAdded: (list: AddToListTarget) => void
}

export function ListPicker({ item, product, userId, onAdded }: ListPickerProps): React.JSX.Element {
  const t = useTranslate()
  const listsQuery = useMyLists()
  const addToList = useAddToList(userId)
  const [isCreating, setIsCreating] = useState(false)
  const [createdListId, setCreatedListId] = useState<string | null>(null)
  const [discoveredListIds, setDiscoveredListIds] = useState<readonly string[]>([])
  const { listIdsByItemId } = useMyListsLibrary()
  const alreadyInIds = new Set([...(listIdsByItemId.get(item.itemId) ?? []), ...discoveredListIds])
  const add = (list: AddToListTarget, quantityDesired: number): void => {
    addToList.mutate(
      { list, item, product, quantityDesired, isAddingMore: alreadyInIds.has(list.id) },
      {
        onSuccess: () => {
          onAdded(list)
        },
        onError: (error) => {
          if (isAlreadyInListError(error)) setDiscoveredListIds((ids) => [...ids, list.id])
        },
      },
    )
  }
  const addToCreatedList = (list: AddToListTarget): void => {
    setIsCreating(true)
    addToList.mutate(
      { list, item, product, quantityDesired: DEFAULT_QUANTITY_DESIRED, isAddingMore: false },
      {
        onSuccess: () => {
          onAdded(list)
        },
        onError: () => {
          setCreatedListId(list.id)
          setIsCreating(false)
        },
      },
    )
  }
  if (listsQuery.data === undefined) {
    return listsQuery.isError ? (
      <PickerLoadError
        isRetrying={listsQuery.isFetching}
        onRetry={() => void listsQuery.refetch()}
      />
    ) : (
      <PickerSkeleton />
    )
  }
  const lists = filterAddableLists(listsQuery.data, userId)
  const errorMessage =
    addToList.isError && !isAlreadyInListError(addToList.error)
      ? t(resolveAddToListErrorId(addToList.error))
      : null
  if (lists.length === 0 || isCreating) {
    return (
      <>
        <NewListInline
          title={
            lists.length === 0 ? t('browse.picker.first_list_title') : t('common.nav.new_list')
          }
          kicker={lists.length === 0 ? t('browse.picker.first_list_kicker') : null}
          submitLabel={t('browse.picker.create_and_add')}
          isAdding={addToList.isPending || addToList.isSuccess}
          onCreated={addToCreatedList}
          onCancel={
            lists.length === 0
              ? null
              : () => {
                  setIsCreating(false)
                }
          }
        />
        <PickerError message={errorMessage} />
      </>
    )
  }
  return (
    <ListChoice
      lists={lists}
      alreadyInListIds={alreadyInIds}
      userId={userId}
      preferredListId={createdListId}
      isAdding={addToList.isPending || addToList.isSuccess}
      errorMessage={errorMessage}
      onNewList={() => {
        setIsCreating(true)
      }}
      onAdd={add}
    />
  )
}

interface PickerLoadErrorProps {
  isRetrying: boolean
  onRetry: () => void
}

function PickerLoadError({ isRetrying, onRetry }: PickerLoadErrorProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col items-start gap-3">
      <p role="alert" className="text-small font-medium text-danger">
        {t('browse.picker.lists_error')}
      </p>
      <Button variant="ghost" size="sm" isLoading={isRetrying} onClick={onRetry}>
        {t('common.error_state.try_again')}
      </Button>
    </div>
  )
}
