'use client'

import { ProfileSections } from '@/features/profile/components/profile-sections'
import { useTranslate } from '@/lib/i18n/use-translate'
import { CurrentUserBoundary } from './current-user-boundary'
import { ProfileSkeleton } from './profile-skeleton'

export function ProfileScreen(): React.JSX.Element {
  const t = useTranslate()
  return (
    <CurrentUserBoundary skeleton={<ProfileSkeleton loadingLabel={t('profile.loading')} />}>
      {(user) => <ProfileSections user={user} />}
    </CurrentUserBoundary>
  )
}
