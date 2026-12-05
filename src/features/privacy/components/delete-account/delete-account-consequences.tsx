'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import type { ListsListResponseParsed } from '@keimelion/sdk/schemas'
import { CloseIcon } from '@/components/icons'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useReservationsCount } from '@/features/profile/hooks/use-reservations-count'
import { summariseAccountDeletionLists } from '@/features/privacy/account-deletion'
import type { AccountDeletionLists } from '@/features/privacy/account-deletion'
import { useLocale } from '@/lib/i18n/use-locale'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OwnedListsLoss } from './owned-lists-loss'

const SKELETON_ROWS = ['first', 'second', 'third'] as const

interface DeleteAccountConsequencesProps {
  listsQuery: UseQueryResult<ListsListResponseParsed>
  userId: string
}

export function DeleteAccountConsequences({
  listsQuery,
  userId,
}: DeleteAccountConsequencesProps): React.JSX.Element {
  const t = useTranslate()
  if (listsQuery.data !== undefined) {
    return <LossSummary lists={summariseAccountDeletionLists(listsQuery.data, userId)} />
  }
  if (listsQuery.isError) {
    return (
      <ErrorState
        title={t('privacy.delete.lists_error_title')}
        description={t('privacy.delete.lists_error_description')}
        error={listsQuery.error}
        isRetrying={listsQuery.isFetching}
        onRetry={() => void listsQuery.refetch()}
      />
    )
  }
  return <ConsequencesSkeleton />
}

interface LossSummaryProps {
  lists: AccountDeletionLists
}

function LossSummary({ lists }: LossSummaryProps): React.JSX.Element {
  const t = useTranslate()
  const locale = useLocale()
  const reservationsCount = useReservationsCount().data ?? 0
  const sharedCount = lists.sharedListTitles.length
  const sharedTitles = new Intl.ListFormat(locale).format(lists.sharedListTitles)
  return (
    <>
      <ul className="flex flex-col gap-1.5 text-small">
        <LossItem>{t('privacy.delete.loses_profile')}</LossItem>
        {reservationsCount > 0 ? (
          <LossItem>
            {t('privacy.delete.loses_reservations', { count: reservationsCount })}
          </LossItem>
        ) : null}
        <LossItem>{t('privacy.delete.loses_invitations')}</LossItem>
        {sharedCount > 0 ? (
          <LossItem>
            {t('privacy.delete.loses_shared_places', { count: sharedCount, lists: sharedTitles })}
          </LossItem>
        ) : null}
      </ul>
      {lists.ownedLists.length > 0 ? (
        <OwnedListsLoss lists={lists.ownedLists} hasMoreLists={lists.hasMoreLists} />
      ) : null}
    </>
  )
}

interface LossItemProps {
  children: React.ReactNode
}

function LossItem({ children }: LossItemProps): React.JSX.Element {
  return (
    <li className="flex gap-2">
      <CloseIcon className="mt-0.5 size-4 shrink-0 text-danger" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  )
}

function ConsequencesSkeleton(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div role="status" className="flex flex-col gap-2">
      <span className="sr-only">{t('privacy.delete.lists_loading')}</span>
      {SKELETON_ROWS.map((row) => (
        <Skeleton key={row} className="h-5 w-3/4" />
      ))}
      <Skeleton className="mt-2 h-28 w-full rounded-field" />
    </div>
  )
}
