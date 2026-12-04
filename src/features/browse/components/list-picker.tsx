'use client'

import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { resolveAddToListErrorId } from '@/features/browse/browse'
import type { CatalogItem } from '@/features/browse/browse'
import { useAddToList } from '@/features/browse/hooks/use-add-to-list'
import type { AddToListTarget } from '@/features/browse/hooks/use-add-to-list'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { collectVisibleLists } from '@/features/lists/my-lists'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ListChoice } from './list-choice'
import { NewListInline } from './new-list-inline'
import { PickerError } from './picker-error'

const SKELETON_ROW_KEYS = ['first', 'second', 'third'] as const

interface ListPickerProps {
  item: CatalogItem
  userId: string
  onAdded: (list: AddToListTarget) => void
}

export function ListPicker({ item, userId, onAdded }: ListPickerProps): React.JSX.Element {
  const t = useTranslate()
  const listsQuery = useMyLists()
  const addToList = useAddToList(userId)
  const [isCreating, setIsCreating] = useState(false)
  const add = (list: AddToListTarget, quantityDesired: number): void => {
    addToList.mutate(
      { list, itemId: item.id, quantityDesired },
      {
        onSuccess: () => {
          onAdded(list)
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
      <PickerSkeleton loadingLabel={t('browse.picker.loading')} />
    )
  }
  const lists = collectVisibleLists(pages)
  if (lists.length === 0 && listsQuery.hasNextPage) {
    return <PickerSkeleton loadingLabel={t('browse.picker.loading')} />
  }
  const errorMessage = addToList.isError ? t(resolveAddToListErrorId(addToList.error)) : null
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
          onCreated={(list) => {
            add(list, 1)
          }}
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
      userId={userId}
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

interface PickerSkeletonProps {
  loadingLabel: string
}

function PickerSkeleton({ loadingLabel }: PickerSkeletonProps): React.JSX.Element {
  return (
    <div role="status" className="flex flex-col gap-2">
      <span className="sr-only">{loadingLabel}</span>
      {SKELETON_ROW_KEYS.map((rowKey) => (
        <Skeleton key={rowKey} className="h-16 w-full rounded-[18px]" />
      ))}
    </div>
  )
}
