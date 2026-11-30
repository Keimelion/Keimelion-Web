import type { Metadata } from 'next'
import { PlaceholderPage } from '@/components/shared/placeholder-page'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.reservations') }
}

export default function ReservationsPage(): React.JSX.Element {
  return (
    <PlaceholderPage
      titleId="profile.sections.reservations"
      descriptionId="common.placeholder.coming_soon"
    />
  )
}
