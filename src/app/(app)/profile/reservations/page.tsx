import type { Metadata } from 'next'
import { MyReservations } from '@/features/my-reservations/components/my-reservations'
import { MyReservationsLayouts } from '@/features/my-reservations/my-reservations'
import { ProfileSubpage } from '@/features/profile/components/profile-subpage'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.reservations') }
}

export default async function ReservationsPage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <ProfileSubpage
      title={t('profile.sections.reservations')}
      kicker={t('profile.reservations.kicker')}
    >
      <MyReservations layout={MyReservationsLayouts.SCREEN} />
    </ProfileSubpage>
  )
}
