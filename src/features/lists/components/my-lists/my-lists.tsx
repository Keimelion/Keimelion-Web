'use client'

import { ErrorState } from '@/components/shared/error-state'
import { FirstVisit } from '@/features/lists/components/first-visit'
import { ListsSkeleton } from '@/features/lists/components/lists-skeleton'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useCreatedListId } from '@/features/lists/hooks/use-created-list-id'
import { useIsFirstVisit } from '@/features/lists/hooks/use-is-first-visit'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsHydrated } from '@/lib/use-is-hydrated'
import { HEADER_OVERLAP_CLASS_NAME } from '@/features/lists/components/lists-grid'
import { ListsBoard } from './lists-board'

export function MyLists(): React.JSX.Element {
  const isHydrated = useIsHydrated()
  const listsQuery = useMyLists()
  const userQuery = useCurrentUser()
  const occasionTypesQuery = useOccasionTypes()
  const createdListId = useCreatedListId()
  const isFirstVisit = useIsFirstVisit()
  const lists = listsQuery.data
  const user = userQuery.data
  if (!isHydrated) return <MyListsSkeleton />
  if (lists === undefined || user === undefined) {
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
    return <MyListsSkeleton />
  }
  if (occasionTypesQuery.isPending) {
    return <MyListsSkeleton />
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
  if (isFirstVisit) {
    return (
      <FirstVisit lists={lists} currentUserId={user.id} occasionTypes={occasionTypesQuery.data} />
    )
  }
  return (
    <ListsBoard
      lists={lists}
      currentUserId={user.id}
      occasionTypes={occasionTypesQuery.data}
      createdListId={createdListId}
    />
  )
}

function MyListsSkeleton(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className={HEADER_OVERLAP_CLASS_NAME}>
      <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
    </div>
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
    <div className="pt-8">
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
    </div>
  )
}
