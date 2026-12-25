import type { Metadata } from 'next'
import { PersonalInfoScreen } from '@/features/profile/components/personal-info-screen'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.sections.personal_info') }
}

export default function PersonalInfoRoute(): React.JSX.Element {
  return <PersonalInfoScreen />
}
