'use client'

import { useRouter } from 'next/navigation'
import { ChangePasswordForm } from '@/features/profile/components/change-password-form'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { CurrentUserBoundary } from './current-user-boundary'
import { ProfileFormSkeleton } from './profile-form-skeleton'
import { ResetPasswordButton } from './reset-password-button'

export function ChangePasswordScreen(): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  return (
    <CurrentUserBoundary skeleton={<ProfileFormSkeleton loadingLabel={t('profile.loading')} />}>
      {(user) => (
        <div className="flex flex-col gap-5">
          <ChangePasswordForm
            email={user.email}
            onChanged={() => {
              router.push(AppPaths.PROFILE)
            }}
          />
          <ResetPasswordButton email={user.email} />
        </div>
      )}
    </CurrentUserBoundary>
  )
}
