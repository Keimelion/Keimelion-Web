import type { Metadata } from 'next'
import { ManageReservation } from '@/features/manage-reservation/components/manage-reservation'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface ManageReservationPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return {
    title: t('manage_reservation.metadata.title'),
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
  }
}

export default async function ManageReservationPage({
  params,
}: ManageReservationPageProps): Promise<React.JSX.Element> {
  const { id } = await params
  return (
    <section className="mx-auto flex w-full max-w-form flex-col py-8 lg:py-16">
      <ManageReservation reservationId={id} />
    </section>
  )
}
