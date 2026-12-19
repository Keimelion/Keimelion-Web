import type { Metadata } from 'next'
import { ProfileScreen } from '@/features/profile/components/profile-screen'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.title') }
}

export default function ProfilePage(): React.JSX.Element {
  return <ProfileScreen />
}
