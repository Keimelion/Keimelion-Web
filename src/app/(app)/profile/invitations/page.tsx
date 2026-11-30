import type { Metadata } from 'next'
import { PlaceholderPage } from '@/components/shared/placeholder-page'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.invitations') }
}

export default function InvitationsPage(): React.JSX.Element {
  return (
    <PlaceholderPage
      titleId="profile.sections.invitations"
      descriptionId="common.placeholder.coming_soon"
    />
  )
}
