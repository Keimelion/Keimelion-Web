'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useReservationsCount } from '@/features/profile/hooks/use-reservations-count'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ProfileSectionCard } from './profile-section-card'

export function ReservationsCard(): React.JSX.Element {
  const t = useTranslate()
  return (
    <ProfileSectionCard
      id={ProfileSectionIds.RESERVATIONS}
      title={t('profile.sections.reservations')}
      kicker={t('profile.reservations.kicker')}
    >
      <ReservationsSummary />
    </ProfileSectionCard>
  )
}

function ReservationsSummary(): React.JSX.Element {
  const t = useTranslate()
  const countQuery = useReservationsCount()
  if (countQuery.isPending) {
    return (
      <div role="status" className="flex flex-col gap-2">
        <span className="sr-only">{t('profile.reservations.loading')}</span>
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-9 w-44 rounded-pill" />
      </div>
    )
  }
  if (countQuery.isError) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-muted-foreground">{t('profile.reservations.error')}</p>
        <Button
          variant="ghost"
          size="sm"
          isLoading={countQuery.isFetching}
          onClick={() => void countQuery.refetch()}
        >
          {t('common.error_state.try_again')}
        </Button>
      </div>
    )
  }
  if (countQuery.data === 0) {
    return (
      <div className="flex flex-col gap-1">
        <p className="font-bold">{t('profile.reservations.empty_title')}</p>
        <p className="text-small text-muted-foreground">
          {t('profile.reservations.empty_description')}
        </p>
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p>{t('profile.reservations.offering', { count: countQuery.data })}</p>
      <Button variant="light" size="sm" asChild>
        <Link href={AppPaths.PROFILE_RESERVATIONS}>{t('profile.reservations.see_all')}</Link>
      </Button>
    </div>
  )
}
