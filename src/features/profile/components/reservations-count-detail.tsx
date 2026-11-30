'use client'

import { useReservationsCount } from '@/features/profile/hooks/use-reservations-count'
import { useTranslate } from '@/lib/i18n/use-translate'

export function ReservationsCountDetail(): React.JSX.Element | null {
  const t = useTranslate()
  const countQuery = useReservationsCount()
  if (countQuery.data === undefined) return null
  return <>{t('profile.reservations.count', { count: countQuery.data })}</>
}
