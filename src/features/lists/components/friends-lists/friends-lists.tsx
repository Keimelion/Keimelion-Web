'use client'

import { HeartIcon } from '@/components/icons'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { LISTS_GRID_CLASS_NAME } from '@/features/lists/components/lists-section'
import { ListsSkeleton } from '@/features/lists/components/lists-skeleton'
import {
  QUIET_ICON_CLASS_NAME,
  QuietPlaceholder,
} from '@/features/lists/components/quiet-placeholder'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { useRemoveViewedList } from '@/features/lists/hooks/use-remove-viewed-list'
import { useViewedLists } from '@/features/lists/hooks/use-viewed-lists'
import { collectUniqueViewedLists } from '@/features/lists/viewed-lists'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { FriendListCard } from './friend-list-card'

export function FriendsLists(): React.JSX.Element {
  const t = useTranslate()
  const viewedListsQuery = useViewedLists()
  const occasionTypesQuery = useOccasionTypes()
  const { remove, removingSlugs } = useRemoveViewedList()
  const pages = viewedListsQuery.data?.pages
  if (pages === undefined && viewedListsQuery.isError) {
    return (
      <ErrorState
        title={t('lists.friends.error_title')}
        description={
          isConnectionError(viewedListsQuery.error)
            ? t('lists.friends.error_connection')
            : t('lists.friends.error_server')
        }
        error={viewedListsQuery.error}
        isRetrying={viewedListsQuery.isFetching}
        onRetry={() => void viewedListsQuery.refetch()}
      />
    )
  }
  const lists = collectUniqueViewedLists(pages ?? []).filter(({ slug }) => !removingSlugs.has(slug))
  const isWaitingForMore = lists.length === 0 && viewedListsQuery.hasNextPage
  if (pages === undefined || occasionTypesQuery.isPending || isWaitingForMore) {
    return <ListsSkeleton loadingLabel={t('lists.friends.loading')} />
  }
  if (lists.length === 0) {
    return (
      <QuietPlaceholder
        paper={OccasionPapers.SKY}
        icon={<HeartIcon className={QUIET_ICON_CLASS_NAME} />}
        title={t('lists.overview.friends_quiet_title')}
        body={t('lists.overview.friends_quiet_body')}
      />
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <ul className={LISTS_GRID_CLASS_NAME}>
        {lists.map((list) => (
          <FriendListCard
            key={list.id}
            list={list}
            occasion={occasionTypesQuery.data?.find(({ id }) => id === list.occasionTypeId) ?? null}
            onRemove={remove}
          />
        ))}
      </ul>
      {viewedListsQuery.hasNextPage ? (
        <div className="flex flex-col items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            isLoading={viewedListsQuery.isFetchingNextPage}
            onClick={() => void viewedListsQuery.fetchNextPage()}
          >
            {t('lists.friends.show_more')}
          </Button>
          {viewedListsQuery.isFetchNextPageError && !viewedListsQuery.isFetchingNextPage ? (
            <p role="alert" className="text-small text-danger">
              {t('lists.friends.show_more_error')}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
