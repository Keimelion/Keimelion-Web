'use client'

import {
  PersonalInfoForm,
  PersonalInfoLayouts,
} from '@/features/profile/components/personal-info-form'
import { useTranslate } from '@/lib/i18n/use-translate'
import { CurrentUserBoundary } from './current-user-boundary'
import { ProfileFormSkeleton } from './profile-form-skeleton'

export function PersonalInfoScreen(): React.JSX.Element {
  const t = useTranslate()
  return (
    <CurrentUserBoundary skeleton={<ProfileFormSkeleton loadingLabel={t('profile.loading')} />}>
      {(user) => (
        <PersonalInfoForm user={user} layout={PersonalInfoLayouts.STACKED} secondaryAction={null} />
      )}
    </CurrentUserBoundary>
  )
}
