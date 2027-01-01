'use client'

import type { OfferedProvider } from '@/features/auth/offered-providers'
import { ProfileMobile } from '@/features/profile/components/profile-mobile'
import { ProfileSections } from '@/features/profile/components/profile-sections'
import { listLinkableProviders } from '@/features/profile/profile-user'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'
import { CurrentUserBoundary } from './current-user-boundary'
import { ProfileSkeleton } from './profile-skeleton'

interface ProfileScreenProps {
  offeredProviders: OfferedProvider[]
}

export function ProfileScreen({ offeredProviders }: ProfileScreenProps): React.JSX.Element {
  const t = useTranslate()
  const isDesktop = useIsDesktopViewport()
  return (
    <CurrentUserBoundary skeleton={<ProfileSkeleton loadingLabel={t('profile.loading')} />}>
      {(user) => {
        const linkableProviders = listLinkableProviders(user, offeredProviders)
        if (isDesktop) return <ProfileSections user={user} linkableProviders={linkableProviders} />
        return <ProfileMobile user={user} linkableProviders={linkableProviders} />
      }}
    </CurrentUserBoundary>
  )
}
