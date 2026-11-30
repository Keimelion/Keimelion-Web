'use client'

import { ProfileDesktop } from '@/features/profile/components/profile-desktop'
import { ProfileMobile } from '@/features/profile/components/profile-mobile'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'
import { CurrentUserBoundary } from './current-user-boundary'
import { ProfileSkeleton } from './profile-skeleton'

export function ProfileScreen(): React.JSX.Element {
  const t = useTranslate()
  const isDesktop = useIsDesktopViewport()
  return (
    <CurrentUserBoundary skeleton={<ProfileSkeleton loadingLabel={t('profile.loading')} />}>
      {(user) => (isDesktop ? <ProfileDesktop user={user} /> : <ProfileMobile user={user} />)}
    </CurrentUserBoundary>
  )
}
