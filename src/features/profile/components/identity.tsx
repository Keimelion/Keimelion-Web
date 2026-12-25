'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { getUserDisplayName } from '@/features/account/user-identity'
import { PersonalInfoForm } from '@/features/profile/components/personal-info-form'
import { ProfilePhoto } from '@/features/profile/components/profile-photo'
import { useTranslate } from '@/lib/i18n/use-translate'

interface IdentityProps {
  user: UserDetailParsed
  action: React.ReactNode
}

export function Identity({ user, action }: IdentityProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <div className="flex items-center gap-3 lg:gap-4">
        <ProfilePhoto user={user} className="size-12 text-[22px] lg:size-16 lg:text-[28px]" />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="font-display text-xl leading-7 font-extrabold tracking-[-0.035em] wrap-anywhere lg:text-2xl">
            {getUserDisplayName(user)}
          </p>
          <p className="text-small text-muted-foreground lg:text-sm">
            {t('profile.personal_info.member_since', { date: user.createdAt.getTime() })}
          </p>
        </div>
        {action}
      </div>
      <PersonalInfoForm user={user} />
    </>
  )
}
