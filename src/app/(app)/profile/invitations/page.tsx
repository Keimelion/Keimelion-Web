import type { Metadata } from 'next'
import { ProfileSubpage } from '@/features/profile/components/profile-subpage'
import { InvitationsScreen } from '@/features/profile/components/invitations-screen'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.invitations') }
}

export default async function InvitationsPage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <ProfileSubpage
      title={t('profile.sections.invitations')}
      kicker={t('profile.invitations.kicker')}
    >
      <InvitationsScreen />
    </ProfileSubpage>
  )
}
