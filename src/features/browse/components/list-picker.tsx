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
import { collectVisibleLists } from '@/features/lists/my-lists'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ListChoice } from './list-choice'
import { NewListInline } from './new-list-inline'
import { PickerError } from './picker-error'
import { PickerSkeleton } from './picker-skeleton'

interface ListPickerProps {
  item: ItemToAdd
  alreadyInListIds: readonly string[]
  userId: string
  onAdded: (list: AddToListTarget) => void
}

export function ListPicker({
  item,
  alreadyInListIds,
  userId,
  onAdded,
}: ListPickerProps): React.JSX.Element {
  const t = useTranslate()
  const listsQuery = useMyLists()
  const addToList = useAddToList(userId)
  const [isCreating, setIsCreating] = useState(false)
  const [createdListId, setCreatedListId] = useState<string | null>(null)
  const [discoveredListIds, setDiscoveredListIds] = useState<readonly string[]>([])
  const alreadyInIds = new Set([...alreadyInListIds, ...discoveredListIds])
  const add = (list: AddToListTarget, quantityDesired: number): void => {
    addToList.mutate(
      { list, item, quantityDesired, isAddingMore: alreadyInIds.has(list.id) },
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
    addToList.mutate(
      { list, item, quantityDesired: DEFAULT_QUANTITY_DESIRED, isAddingMore: false },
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
  const pages = listsQuery.data?.pages
  if (pages === undefined) {
    return listsQuery.isError ? (
      <PickerLoadError
        isRetrying={listsQuery.isFetching}
        onRetry={() => void listsQuery.refetch()}
      />
    ) : (
      <PickerSkeleton />
    )
  }
  const lists = filterAddableLists(collectVisibleLists(pages), userId)
  const isWaitingForCreatedList =
    createdListId !== null && !lists.some(({ id }) => id === createdListId)
  if (lists.length === 0 && (listsQuery.hasNextPage || isWaitingForCreatedList)) {
    return listsQuery.isFetching || listsQuery.hasNextPage ? (
      <PickerSkeleton />
    ) : (
      <PickerLoadError isRetrying={false} onRetry={() => void listsQuery.refetch()} />
    )
  }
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
