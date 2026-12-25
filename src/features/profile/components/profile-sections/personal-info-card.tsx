'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { LogOutButton } from '@/features/account/components/log-out-button'
import { getUserDisplayName } from '@/features/account/user-identity'
import { PersonalInfoForm } from '@/features/profile/components/personal-info-form'
import { ProfilePhoto } from '@/features/profile/components/profile-photo'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
import { hasPassword } from '@/features/profile/profile-user'
import { useId, useState } from 'react'
import { useTranslate } from '@/lib/i18n/use-translate'
import { AccountEmailField } from '@/features/profile/components/account-email-field'
import { ChangeEmailDialog } from '@/features/profile/components/change-email'
import { ChangePasswordForm } from '@/features/profile/components/change-password-form'
import { ResetPasswordButton } from '@/features/profile/components/reset-password-button'
import { ProfileSectionCard } from './profile-section-card'

interface PersonalInfoCardProps {
  user: UserDetailParsed
}

export function PersonalInfoCard({ user }: PersonalInfoCardProps): React.JSX.Element {
  const t = useTranslate()
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false)
  const openEmailDialog = (): void => {
    setIsEmailDialogOpen(true)
  }
  return (
    <ProfileSectionCard
      id={ProfileSectionIds.PERSONAL_INFO}
      title={t('profile.sections.personal_info')}
      kicker={null}
    >
      <div className="flex items-center gap-4">
        <ProfilePhoto user={user} className="size-14 text-[26px] lg:size-16 lg:text-[30px]" />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="font-display text-2xl font-extrabold tracking-[-0.035em] wrap-anywhere">
            {getUserDisplayName(user)}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('profile.personal_info.member_since', { date: user.createdAt.getTime() })}
          </p>
        </div>
        <LogOutButton size="sm" className="shrink-0" />
      </div>
      <PersonalInfoForm
        user={user}
        emailField={
          <AccountEmailField
            email={user.email}
            onChangeRequest={hasPassword(user) ? openEmailDialog : null}
          />
        }
      />
      <ChangeEmailDialog
        user={user}
        open={isEmailDialogOpen}
        onClose={() => {
          setIsEmailDialogOpen(false)
        }}
      />
      {hasPassword(user) ? <PasswordSection email={user.email} /> : null}
    </ProfileSectionCard>
  )
}

interface PasswordSectionProps {
  email: string
}

function PasswordSection({ email }: PasswordSectionProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3.5 border-t border-rule pt-5">
      <h3 id={titleId} className="font-sans text-lg font-bold tracking-normal">
        {t('profile.password.row_title')}
      </h3>
      <ChangePasswordForm email={email} onChanged={null} />
      <ResetPasswordButton email={email} />
    </section>
  )
}
