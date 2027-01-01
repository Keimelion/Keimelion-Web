'use client'

import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { AppLink } from '@/components/shared/app-link'
import {
  BookIcon,
  ExternalIcon,
  EyeIcon,
  KeyIcon,
  LinkIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from '@/components/icons'
import { AppearancePicker } from '@/components/shared/appearance-picker'
import { ScrollSpyNav } from '@/components/shared/scroll-spy-nav'
import type { ScrollSpySection } from '@/components/shared/scroll-spy-nav'
import { SCROLL_SPY_LINK_CLASS_NAME } from '@/components/shared/scroll-spy-nav/scroll-spy-nav-styles'
import { LogOutButton } from '@/features/account/components/log-out-button'
import { EmailPreferences } from '@/features/profile/components/email-preferences'
import { Identity } from '@/features/profile/components/identity'
import { LinkedAccounts } from '@/features/profile/components/linked-accounts'
import { LoginSecurity } from '@/features/profile/components/login-security'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
import { useProfileRequest } from '@/features/profile/hooks/use-profile-request'
import type { LinkableProvider } from '@/features/profile/profile-user'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { PrivacyCard } from './privacy-card'
import { ProfileSectionCard } from './profile-section-card'

interface ProfileSectionsProps {
  user: CurrentUserDetailParsed
  linkableProviders: LinkableProvider[]
}

export function ProfileSections({
  user,
  linkableProviders,
}: ProfileSectionsProps): React.JSX.Element {
  const t = useTranslate()
  const { clearRequest } = useProfileRequest()
  const hasLinkedAccounts = linkableProviders.length > 0
  const sections: readonly ScrollSpySection[] = [
    {
      id: ProfileSectionIds.PERSONAL_INFO,
      label: t('profile.sections.personal_info'),
      icon: UserIcon,
      path: null,
    },
    {
      id: ProfileSectionIds.SECURITY,
      label: t('profile.security.title'),
      icon: KeyIcon,
      path: null,
    },
    ...(hasLinkedAccounts
      ? [
          {
            id: ProfileSectionIds.LINKED_ACCOUNTS,
            label: t('profile.linked_accounts.title'),
            icon: LinkIcon,
            path: null,
          },
        ]
      : []),
    {
      id: ProfileSectionIds.EMAILS,
      label: t('profile.sections.emails'),
      icon: MailIcon,
      path: null,
    },
    {
      id: ProfileSectionIds.APPEARANCE,
      label: t('profile.appearance.title'),
      icon: EyeIcon,
      path: null,
    },
    {
      id: ProfileSectionIds.PRIVACY,
      label: t('profile.sections.privacy'),
      icon: LockIcon,
      path: null,
    },
  ]
  return (
    <div className="grid grid-cols-[260px_minmax(0,1fr)] items-start gap-9 py-8">
      <div className="sticky top-6 flex flex-col gap-3">
        <h1 className="text-4xl leading-10">{t('profile.title')}</h1>
        <ScrollSpyNav
          label={t('profile.nav_label')}
          sections={sections}
          initialSectionId={null}
          trailing={
            <div className="flex flex-col gap-1 border-t border-rule pt-3.5">
              <LegalLink />
            </div>
          }
        />
      </div>
      <div className="flex max-w-[860px] min-w-0 flex-col gap-5">
        <ProfileSectionCard
          id={ProfileSectionIds.PERSONAL_INFO}
          title={t('profile.identity.title')}
          kicker={null}
        >
          <Identity user={user} action={<LogOutButton size="sm" className="shrink-0" />} />
        </ProfileSectionCard>
        <ProfileSectionCard
          id={ProfileSectionIds.SECURITY}
          title={t('profile.security.title')}
          kicker={null}
        >
          <LoginSecurity user={user} onSignInChanged={clearRequest} />
        </ProfileSectionCard>
        {hasLinkedAccounts ? (
          <ProfileSectionCard
            id={ProfileSectionIds.LINKED_ACCOUNTS}
            title={t('profile.linked_accounts.title')}
            kicker={null}
          >
            <LinkedAccounts
              user={user}
              linkableProviders={linkableProviders}
              onSignInChanged={clearRequest}
            />
          </ProfileSectionCard>
        ) : null}
        <ProfileSectionCard
          id={ProfileSectionIds.EMAILS}
          title={t('profile.sections.emails')}
          kicker={null}
        >
          <EmailPreferences user={user} />
        </ProfileSectionCard>
        <ProfileSectionCard
          id={ProfileSectionIds.APPEARANCE}
          title={t('profile.appearance.title')}
          kicker={t('profile.appearance.kicker')}
        >
          <AppearancePicker label={t('profile.appearance.title')} />
          <p className="text-[13px] text-muted-foreground">{t('profile.appearance.system_note')}</p>
        </ProfileSectionCard>
        <PrivacyCard userId={user.id} />
      </div>
    </div>
  )
}

function LegalLink(): React.JSX.Element {
  const t = useTranslate()
  return (
    <AppLink href={AppPaths.LEGAL} className={SCROLL_SPY_LINK_CLASS_NAME}>
      <BookIcon />
      {t('profile.privacy.legal_title')}
      <ExternalIcon className="size-3.5!" />
    </AppLink>
  )
}
