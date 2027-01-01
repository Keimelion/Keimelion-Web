import type { Metadata } from 'next'
import { listOfferedProviders } from '@/features/auth/offered-providers'
import { ProfileScreen } from '@/features/profile/components/profile-screen'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.title') }
}

export default function ProfilePage(): React.JSX.Element {
  return (
    <div data-profile-page className="contents">
      <ProfileScreen offeredProviders={listOfferedProviders()} />
    </div>
  )
}
