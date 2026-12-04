'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import type { ReservationDetailParsed } from '@keimelion/sdk/schemas'
import { ErrorState } from '@/components/shared/error-state'
import { InvalidLink } from '@/features/manage-reservation/components/invalid-link'
import { ManageReservationSkeleton } from '@/features/manage-reservation/components/manage-reservation-skeleton'
import { ManagedReservation } from '@/features/manage-reservation/components/managed-reservation'
import { useReservation } from '@/features/manage-reservation/hooks/use-reservation'
import {
  ReservationAccessKinds,
  useReservationAccess,
} from '@/features/manage-reservation/hooks/use-reservation-access'
import { isReservationGone } from '@/features/manage-reservation/manage-reservation-errors'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ManageReservationProps {
  reservationId: string
}

export function ManageReservation({ reservationId }: ManageReservationProps): React.JSX.Element {
  const access = useReservationAccess(reservationId)
  const reservationQuery = useReservation(reservationId, access)
  if (access === null) return <ManageReservationSkeleton />
  const invalidLink = (
    <InvalidLink
      reservationId={reservationId}
      listSlug={access.knownListSlug}
      canLogIn={access.kind === ReservationAccessKinds.NONE}
      shouldTakeFocus={false}
    />
  )
  if (access.kind === ReservationAccessKinds.NONE) return invalidLink
  if (reservationQuery.isPending) return <ManageReservationSkeleton />
  if (reservationQuery.isError) {
    if (isReservationGone(reservationQuery.error)) return invalidLink
    return <ReservationLoadError reservationQuery={reservationQuery} />
  }
  return <ManagedReservation reservation={reservationQuery.data} reservationToken={access.token} />
}

interface ReservationLoadErrorProps {
  reservationQuery: UseQueryResult<ReservationDetailParsed>
}

function ReservationLoadError({ reservationQuery }: ReservationLoadErrorProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ErrorState
      title={t('manage_reservation.errors.load_title')}
      description={t('manage_reservation.errors.load_description')}
      isRetrying={reservationQuery.isFetching}
      onRetry={() => void reservationQuery.refetch()}
    />
  )
}
