import type { Metadata } from 'next'
import { PrivacyScreen } from '@/features/privacy/components/privacy-screen'
import { ProfileSubpage } from '@/features/profile/components/profile-subpage'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.privacy') }
}

export default async function PrivacyPage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <ProfileSubpage title={t('profile.sections.privacy')} kicker={null}>
      <PrivacyScreen />
    </ProfileSubpage>
  )
}
