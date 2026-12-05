'use client'

import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import Link from 'next/link'
import { useId } from 'react'
import { GiftIcon, PlusIcon } from '@/components/icons'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { LinkRow, RowGroup } from '@/components/shared/row-group'
import { Button } from '@/components/ui/button'
import { getUserGivenName } from '@/features/account/user-identity'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { ListCard } from '@/features/lists/components/list-card'
import { ListsSkeleton } from '@/features/lists/components/lists-skeleton'
import { NewListTile } from '@/features/lists/components/new-list-tile'
import { useLastUsedListId } from '@/features/lists/hooks/use-last-used-list-id'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { collectVisibleLists } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import { AppPaths, buildListPath } from '@/lib/app-paths'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

const HOME_LIST_COUNT = 3

export function SignedInHome(): React.JSX.Element {
  const t = useTranslate()
  const userQuery = useCurrentUser()
  const titleId = useId()
  const userName = userQuery.data === undefined ? null : getUserGivenName(userQuery.data)
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3 lg:gap-4">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col">
          <p className="font-hand text-[26px] leading-6 font-semibold text-hand lg:text-3xl">
            {userName === null
              ? t('home.lists.greeting_anonymous')
              : t('home.lists.greeting', { name: userName })}
          </p>
          <h1 id={titleId} className="text-[30px] leading-[34px] lg:text-[44px] lg:leading-[46px]">
            {t('home.lists.title')}
          </h1>
        </div>
        <Button asChild size="sm" className="lg:hidden">
          <Link href={AppPaths.NEW_LIST}>
            <PlusIcon />
            {t('common.nav.new_list')}
          </Link>
        </Button>
        <Link
          href={AppPaths.LISTS}
          className="touch-target hidden shrink-0 text-[15px] font-bold text-brand underline-offset-4 hover:underline lg:inline"
        >
          {t('home.lists.all')}
        </Link>
      </div>
      <HomeLists userId={userQuery.data?.id ?? null} />
    </section>
  )
}

interface HomeListsProps {
  userId: string | null
}

function HomeLists({ userId }: HomeListsProps): React.JSX.Element {
  const t = useTranslate()
  const listsQuery = useMyLists()
  const occasionTypesQuery = useOccasionTypes()
  const pages = listsQuery.data?.pages
  if (pages === undefined && listsQuery.isError) {
    return (
      <ErrorState
        title={t('lists.overview.error_title')}
        description={
          isConnectionError(listsQuery.error)
            ? t('lists.overview.error_connection')
            : t('lists.overview.error_server')
        }
        isRetrying={listsQuery.isFetching}
        onRetry={() => void listsQuery.refetch()}
      />
    )
  }
  if (pages === undefined || occasionTypesQuery.isPending) {
    return <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
  }
  const lists = collectVisibleLists(pages)
  if (lists.length === 0) {
    return (
      <EmptyState
        paper={OccasionPapers.ROSE}
        title={t('home.lists.empty_title')}
        description={t('home.lists.empty_description')}
        action={
          <Button asChild>
            <Link href={AppPaths.NEW_LIST}>{t('common.nav.create_my_list')}</Link>
          </Button>
        }
      />
    )
  }
  return (
    <HomeListCards lists={lists} userId={userId} occasionTypes={occasionTypesQuery.data ?? []} />
  )
}

interface HomeListCardsProps {
  lists: readonly MyList[]
  userId: string | null
  occasionTypes: OccasionTypesListResponseParsed
}

function HomeListCards({ lists, userId, occasionTypes }: HomeListCardsProps): React.JSX.Element {
  const t = useTranslate()
  const lastUsedListId = useLastUsedListId(userId)
  const lastUsedList = lists.find(({ id }) => id === lastUsedListId) ?? null
  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      {lastUsedList === null ? null : (
        <RowGroup title={null}>
          <LinkRow
            href={buildListPath(lastUsedList.id)}
            icon={GiftIcon}
            label={t('home.lists.continue')}
            detail={lastUsedList.title}
            trailing={null}
            isDanger={false}
          />
        </RowGroup>
      )}
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 *:w-[250px] *:shrink-0 *:snap-start lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-[18px] lg:overflow-visible lg:px-0 lg:*:w-auto">
        {lists.slice(0, HOME_LIST_COUNT).map((list) => (
          <ListCard
            key={list.id}
            list={list}
            occasion={occasionTypes.find(({ id }) => id === list.occasionTypeId) ?? null}
            isJustCreated={false}
          />
        ))}
        <NewListTile label={t('common.nav.new_list')} />
      </ul>
    </div>
  )
}
