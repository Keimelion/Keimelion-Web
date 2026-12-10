'use client'

import { ErrorState } from '@/components/shared/error-state'
import { FirstVisit } from '@/features/lists/components/first-visit'
import { ListsSkeleton } from '@/features/lists/components/lists-skeleton'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useCreatedListId } from '@/features/lists/hooks/use-created-list-id'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { collectVisibleLists } from '@/features/lists/my-lists'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'
import { SharedWithMe } from '@/features/lists/components/shared-with-me'
import { ListsBoard } from './lists-board'

export function MyLists(): React.JSX.Element {
  const t = useTranslate()
  const listsQuery = useMyLists()
  const userQuery = useCurrentUser()
  const occasionTypesQuery = useOccasionTypes()
  const createdListId = useCreatedListId()
  const listPages = listsQuery.data?.pages
  const user = userQuery.data
  if (listPages === undefined || user === undefined) {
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
    return <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
  }
  if (occasionTypesQuery.isPending) {
    return <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
  }
  if (occasionTypesQuery.isError && occasionTypesQuery.data === undefined) {
    return (
      <MyListsError
        error={occasionTypesQuery.error}
        isRetrying={occasionTypesQuery.isFetching}
        onRetry={() => void occasionTypesQuery.refetch()}
      />
    )
  }
  const lists = collectVisibleLists(listPages)
  if (lists.length === 0 && listsQuery.hasNextPage && listsQuery.isFetchNextPageError) {
    return (
      <MyListsError
        error={listsQuery.error}
        isRetrying={listsQuery.isFetchingNextPage}
        onRetry={() => void listsQuery.fetchNextPage()}
      />
    )
  }
  if (lists.length === 0 && listsQuery.hasNextPage) {
    return <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
  }
  if (lists.length === 0) {
    return (
      <div className="flex flex-col gap-8 lg:gap-10">
        <FirstVisit userName={user.username} />
        <SharedWithMe isEmailVerified={user.emailVerifiedAt !== null} hasSharedLists={false}>
          {null}
        </SharedWithMe>
      </div>
    )
  }
  return (
    <ListsBoard
      lists={lists}
      currentUserId={user.id}
      isEmailVerified={user.emailVerifiedAt !== null}
      occasionTypes={occasionTypesQuery.data}
      createdListId={createdListId}
      hasMoreLists={listsQuery.hasNextPage}
      isLoadingMoreLists={listsQuery.isFetchingNextPage}
      hasMoreListsError={listsQuery.isFetchNextPageError}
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
      error={error}
      isRetrying={isRetrying}
      onRetry={onRetry}
    />
  )
}
