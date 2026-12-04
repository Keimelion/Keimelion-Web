import type { Metadata } from 'next'
import { EmailPreferencesScreen } from '@/features/profile/components/email-preferences-screen'
import { ProfileSubpage } from '@/features/profile/components/profile-subpage'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.emails') }
}

export default async function EmailsPage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <ProfileSubpage title={t('profile.sections.emails')} kicker={null}>
      <EmailPreferencesScreen />
    </ProfileSubpage>
  )
}
