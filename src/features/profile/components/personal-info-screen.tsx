'use client'

import { PersonalInfoPage } from '@/features/profile/components/profile-mobile/personal-info-page'
import { ProfileSections } from '@/features/profile/components/profile-sections'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'
import { CurrentUserBoundary } from './current-user-boundary'
import { ProfileSkeleton } from './profile-skeleton'

export function PersonalInfoScreen(): React.JSX.Element {
  const t = useTranslate()
  const isDesktop = useIsDesktopViewport()
  return (
    <CurrentUserBoundary skeleton={<ProfileSkeleton loadingLabel={t('profile.loading')} />}>
      {(user) => (isDesktop ? <ProfileSections user={user} /> : <PersonalInfoPage user={user} />)}
    </CurrentUserBoundary>
  )
}
