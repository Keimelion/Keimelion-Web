import type { Metadata } from 'next'
import { ChangePasswordScreen } from '@/features/profile/components/change-password-screen'
import { ProfileSubpage } from '@/features/profile/components/profile-subpage'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('profile.password.title') }
}

export default async function PasswordPage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <ProfileSubpage title={t('profile.password.title')} kicker={null}>
      <ChangePasswordScreen />
    </ProfileSubpage>
  )
}
