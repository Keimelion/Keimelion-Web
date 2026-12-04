'use client'

import { MyReservations } from '@/features/my-reservations/components/my-reservations'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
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
      <MyReservations layout={MyReservationsLayouts.SECTION} />
    </ProfileSectionCard>
  )
}
