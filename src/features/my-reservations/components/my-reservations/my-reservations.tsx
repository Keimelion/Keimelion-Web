'use client'

import { useEffect } from 'react'
import { LockIcon } from '@/components/icons'
import { AnimatedList, AnimatedListItem } from '@/components/shared/animated-list'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { useCancelMyReservation } from '@/features/my-reservations/hooks/use-cancel-my-reservation'
import { useMyReservations } from '@/features/my-reservations/hooks/use-my-reservations'
import {
  MyReservationsLayouts,
  collectUniqueReservations,
  groupReservationsByList,
} from '@/features/my-reservations/my-reservations'
import type { MyReservationsLayout } from '@/features/my-reservations/my-reservations'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { useCurrentTime } from '@/lib/use-current-time'
import { cn } from '@/lib/utils'
import { MyReservationsSkeleton } from './my-reservations-skeleton'
import { ReservationsEmpty } from './reservations-empty'
import { ReservedListGroup } from './reserved-list-group'

const RELATIVE_TIME_TICK_MS = 60 * 1000

interface MyReservationsProps {
  layout: MyReservationsLayout
}

export function MyReservations({ layout }: MyReservationsProps): React.JSX.Element {
  const t = useTranslate()
  const reservationsQuery = useMyReservations()
  const { cancel, cancellingIds } = useCancelMyReservation()
  const now = useCurrentTime(RELATIVE_TIME_TICK_MS)
  const pages = reservationsQuery.data?.pages
  const reservations =
    pages === undefined
      ? []
      : collectUniqueReservations(pages).filter(
          ({ reservation }) => !cancellingIds.has(reservation.id),
        )
  const isWaitingForMore =
    pages !== undefined &&
    reservations.length === 0 &&
    reservationsQuery.hasNextPage &&
    !reservationsQuery.isFetchNextPageError
  const { fetchNextPage, isFetchingNextPage } = reservationsQuery
  useEffect(() => {
    if (!isWaitingForMore || isFetchingNextPage) return
    void fetchNextPage()
  }, [isWaitingForMore, isFetchingNextPage, fetchNextPage])
  if (pages === undefined) {
    if (reservationsQuery.isError) {
      return (
        <ErrorState
          title={t('my_reservations.error.title')}
          description={
            isConnectionError(reservationsQuery.error)
              ? t('my_reservations.error.connection')
              : t('my_reservations.error.description')
          }
          error={reservationsQuery.error}
          isRetrying={reservationsQuery.isFetching}
          onRetry={() => void reservationsQuery.refetch()}
        />
      )
    }
    return <MyReservationsSkeleton layout={layout} loadingLabel={t('my_reservations.loading')} />
  }
  if (reservations.length === 0 && !reservationsQuery.hasNextPage) {
    return <ReservationsEmpty layout={layout} />
  }
  if (isWaitingForMore) {
    return <MyReservationsSkeleton layout={layout} loadingLabel={t('my_reservations.loading')} />
  }
  const isSection = layout === MyReservationsLayouts.SECTION
  return (
    <div className="flex flex-col gap-4">
      <AnimatedList
        label={t('profile.sections.reservations')}
        className={cn('gap-4', isSection && 'grid items-start gap-5 lg:grid-cols-2')}
      >
        {groupReservationsByList(reservations).map((group) => (
          <AnimatedListItem
            key={group.list.id}
            className={isSection ? '-mx-4 -mb-8 px-4 pb-8' : undefined}
          >
            <ReservedListGroup group={group} now={now} layout={layout} onCancel={cancel} />
          </AnimatedListItem>
        ))}
      </AnimatedList>
      {reservationsQuery.hasNextPage ? (
        <div className="flex flex-col items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            isLoading={reservationsQuery.isFetchingNextPage}
            onClick={() => void reservationsQuery.fetchNextPage()}
          >
            {t('my_reservations.show_more')}
          </Button>
          {reservationsQuery.isFetchNextPageError && !reservationsQuery.isFetchingNextPage ? (
            <p role="alert" className="text-small text-danger">
              {t('my_reservations.show_more_error')}
            </p>
          ) : null}
        </div>
      ) : null}
      {isSection ? null : <PrivacyNote />}
    </div>
  )
}

function PrivacyNote(): React.JSX.Element {
  const translateRich = useTranslateRich()
  return (
    <Callout
      tone={CalloutTones.INFO}
      title={null}
      kicker={null}
      icon={LockIcon}
      action={null}
      onDismiss={null}
    >
      {translateRich('my_reservations.privacy_note', {
        b: (chunks) => <b>{chunks}</b>,
      })}
    </Callout>
  )
}
