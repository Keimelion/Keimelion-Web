'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { EyeIcon, LockIcon, MailIcon, UserIcon } from '@/components/icons'
import { AppearancePicker } from '@/components/shared/appearance-picker'
import { FeedbackLink } from '@/components/shared/feedback-link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { ScrollSpyNav } from '@/components/shared/scroll-spy-nav'
import type { ScrollSpySection } from '@/components/shared/scroll-spy-nav'
import { LogOutButton } from '@/features/account/components/log-out-button'
import { EmailPreferences } from '@/features/profile/components/email-preferences'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
import { AppPaths } from '@/lib/app-paths'
import { DEFAULT_FEEDBACK_REQUEST } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { PersonalInfoCard } from './personal-info-card'
import { PrivacyCard } from './privacy-card'
import { ProfileSectionCard } from './profile-section-card'

interface ProfileSectionsProps {
  user: UserDetailParsed
}

export function ProfileSections({ user }: ProfileSectionsProps): React.JSX.Element {
  const t = useTranslate()
  const sections: readonly ScrollSpySection[] = [
    {
      id: ProfileSectionIds.PERSONAL_INFO,
      label: t('profile.sections.personal_info'),
      icon: UserIcon,
      path: null,
    },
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
    <div className="flex flex-col gap-4 py-4 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-9 lg:py-8">
      <div className="flex flex-col gap-3 lg:sticky lg:top-6">
        <h1 className="text-[30px] leading-[34px] lg:text-[34px] lg:leading-[38px]">
          {t('profile.title')}
        </h1>
        <ScrollSpyNav
          label={t('profile.nav_label')}
          sections={sections}
          initialSectionId={null}
          trailing={
            <div className="mt-2 flex flex-col items-start gap-1 border-t border-rule pt-3">
              <LegalLink />
              <LogOutButton className="mt-2" />
            </div>
          }
        />
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <PersonalInfoCard user={user} />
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
        <MobileAccountLinks />
      </div>
    </div>
  )
}

function MobileAccountLinks(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col items-center gap-1 pt-2 lg:hidden">
      <FeedbackLink
        request={DEFAULT_FEEDBACK_REQUEST}
        className={cn(INLINE_LINK_CLASS_NAME, 'inline-flex min-h-11 items-center px-3.5')}
      >
        {t('common.account_menu.send_feedback')}
      </FeedbackLink>
      <LegalLink />
      <LogOutButton className="mt-2" />
    </div>
  )
}

function LegalLink(): React.JSX.Element {
  const t = useTranslate()
  return (
    <Link
      href={AppPaths.LEGAL}
      className={cn(INLINE_LINK_CLASS_NAME, 'inline-flex min-h-11 items-center gap-1.5 px-3.5')}
    >
      {t('profile.privacy.legal_title')}
      <ArrowUpRight aria-hidden="true" className="size-4" />
    </Link>
  )
}
