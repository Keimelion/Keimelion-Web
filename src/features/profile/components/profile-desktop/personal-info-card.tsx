'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { getUserDisplayName } from '@/features/account/user-identity'
import {
  PersonalInfoForm,
  PersonalInfoLayouts,
} from '@/features/profile/components/personal-info-form'
import { UserAvatar } from '@/features/profile/components/user-avatar'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
import { hasPassword } from '@/features/profile/profile-user'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ChangePasswordForm } from '@/features/profile/components/change-password-form'
import { ResetPasswordButton } from '@/features/profile/components/reset-password-button'
import { ProfileSectionCard } from './profile-section-card'

interface PersonalInfoCardProps {
  user: UserDetailParsed
}

export function PersonalInfoCard({ user }: PersonalInfoCardProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ProfileSectionCard
      id={ProfileSectionIds.PERSONAL_INFO}
      title={t('profile.sections.personal_info')}
      kicker={null}
    >
      <div className="flex items-center gap-4">
        <UserAvatar user={user} className="size-16 text-[30px]" />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="font-display text-2xl font-extrabold tracking-[-0.035em] wrap-anywhere">
            {getUserDisplayName(user)}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('profile.personal_info.member_since', { date: user.createdAt.getTime() })}
          </p>
        </div>
      </div>
      <PersonalInfoForm user={user} layout={PersonalInfoLayouts.GRID} />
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
  const panelId = useId()
  const [isOpen, setIsOpen] = useState(false)
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3.5 border-t border-rule pt-5">
      <div className="flex items-center justify-between gap-3">
        <h3 id={titleId} className="font-sans text-lg font-bold tracking-normal">
          {t('profile.password.row_title')}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => {
            setIsOpen((wasOpen) => !wasOpen)
          }}
        >
          {isOpen ? t('profile.password.close') : t('profile.password.open')}
        </Button>
      </div>
      {isOpen ? (
        <div id={panelId} className="flex flex-col gap-3.5">
          <ChangePasswordForm
            email={email}
            onChanged={() => {
              setIsOpen(false)
            }}
          />
          <ResetPasswordButton email={email} />
        </div>
      ) : null}
    </section>
  )
}
