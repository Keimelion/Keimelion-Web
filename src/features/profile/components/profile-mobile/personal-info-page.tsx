'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { ChevronLeftIcon } from '@/components/icons'
import { AppLink } from '@/components/shared/app-link'
import { Card } from '@/components/ui/card'
import { Identity } from '@/features/profile/components/identity'
import { LoginSecurity } from '@/features/profile/components/login-security'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface PersonalInfoPageProps {
  user: UserDetailParsed
}

export function PersonalInfoPage({ user }: PersonalInfoPageProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-3 py-2">
      <header className="flex items-center gap-1">
        <AppLink
          href={AppPaths.PROFILE}
          aria-label={t('profile.personal_info.back')}
          className="-ml-2.5 flex size-11 shrink-0 items-center justify-center rounded-pill outline-none focus-ring"
        >
          <ChevronLeftIcon className="size-[22px]" />
        </AppLink>
        <h1 className="text-[22px] leading-7">{t('profile.sections.personal_info')}</h1>
      </header>
      <Card className="flex flex-col gap-3.5 p-4">
        <Identity user={user} action={null} />
      </Card>
      <Card className="flex flex-col gap-1 p-4">
        <h2 className="text-lg leading-6">{t('profile.security.title')}</h2>
        <LoginSecurity user={user} />
      </Card>
    </div>
  )
}
