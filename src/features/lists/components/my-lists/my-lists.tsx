'use client'

import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import type { ApiErrorCode } from '@keimelion/sdk/client'
import { ErrorState } from '@/components/shared/error-state'
import { FirstVisit } from '@/features/lists/components/first-visit'
import { ListsSkeleton } from '@/features/lists/components/lists-skeleton'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useCreatedListId } from '@/features/lists/hooks/use-created-list-id'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ListsBoard } from './lists-board'

const CONNECTION_ERROR_CODES: readonly ApiErrorCode[] = [
  ClientErrorCode.NETWORK_ERROR,
  ClientErrorCode.TIMEOUT,
]

export function MyLists(): React.JSX.Element {
  const t = useTranslate()
  const listsQuery = useMyLists()
  const userQuery = useCurrentUser()
  const occasionTypesQuery = useOccasionTypes()
  const createdListId = useCreatedListId()
  if (listsQuery.isError || userQuery.isError) {
    const retry = (): void => {
      void listsQuery.refetch()
      void userQuery.refetch()
    }
    return (
      <MyListsError
        error={listsQuery.error ?? userQuery.error}
        isRetrying={listsQuery.isFetching || userQuery.isFetching}
        onRetry={retry}
      />
    )
  }
  if (listsQuery.isPending || userQuery.isPending || occasionTypesQuery.isPending) {
    return <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
  }
  const lists = listsQuery.data.pages.flatMap((page) => page.items)
  if (lists.length === 0) return <FirstVisit userName={userQuery.data.username} />
  return (
    <ListsBoard
      lists={lists}
      currentUserId={userQuery.data.id}
      occasionTypes={occasionTypesQuery.data ?? []}
      createdListId={createdListId}
      hasMoreLists={listsQuery.hasNextPage}
      isLoadingMoreLists={listsQuery.isFetchingNextPage}
      onShowMoreLists={() => void listsQuery.fetchNextPage()}
    />
  )
}

interface MyListsErrorProps {
  error: Error | null
  isRetrying: boolean
  onRetry: () => void
}

function MyListsError({ error, isRetrying, onRetry }: MyListsErrorProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ErrorState
      title={t('lists.overview.error_title')}
      description={
        isConnectionError(error)
          ? t('lists.overview.error_connection')
          : t('lists.overview.error_server')
      }
      isRetrying={isRetrying}
      onRetry={onRetry}
    />
  )
}

function isConnectionError(error: Error | null): boolean {
  return error instanceof ApiError && CONNECTION_ERROR_CODES.includes(error.code)
}
