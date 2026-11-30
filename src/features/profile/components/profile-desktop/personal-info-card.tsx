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
import { useTranslate } from '@/lib/i18n/use-translate'
import { ChangePasswordDialog } from './change-password-dialog'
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
        <div className="flex min-w-0 flex-col">
          <p className="font-display text-2xl font-extrabold tracking-[-0.035em] wrap-anywhere">
            {getUserDisplayName(user)}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('profile.personal_info.member_since', { date: user.createdAt.getTime() })}
          </p>
        </div>
      </div>
      <PersonalInfoForm
        user={user}
        layout={PersonalInfoLayouts.GRID}
        secondaryAction={hasPassword(user) ? <ChangePasswordDialog email={user.email} /> : null}
      />
    </ProfileSectionCard>
  )
}
