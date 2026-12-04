import type { Metadata } from 'next'
import { PersonalInfoScreen } from '@/features/profile/components/personal-info-screen'
import { ProfileSubpage } from '@/features/profile/components/profile-subpage'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.personal_info') }
}

export default async function PersonalInfoPage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <ProfileSubpage title={t('profile.sections.personal_info')} kicker={null}>
      <PersonalInfoScreen />
    </ProfileSubpage>
  )
}
