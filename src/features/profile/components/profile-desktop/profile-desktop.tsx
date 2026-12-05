'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import Link from 'next/link'
import {
  BookIcon,
  EyeIcon,
  FeedbackIcon,
  GiftIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from '@/components/icons'
import { AppearancePicker } from '@/components/shared/appearance-picker'
import { FeedbackLink } from '@/components/shared/feedback-link'
import { SCROLL_SPY_LINK_CLASS_NAME, ScrollSpyNav } from '@/components/shared/scroll-spy-nav'
import type { ScrollSpySection } from '@/components/shared/scroll-spy-nav'
import {
  InvitationsLayouts,
  MyInvitations,
} from '@/features/collaboration/components/my-invitations'
import { EmailPreferences } from '@/features/profile/components/email-preferences'
import { ProfileSectionIds } from '@/features/profile/profile-sections'
import { AppPaths } from '@/lib/app-paths'
import { DEFAULT_FEEDBACK_REQUEST } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { PersonalInfoCard } from './personal-info-card'
import { PrivacyCard } from './privacy-card'
import { ProfileSectionCard } from './profile-section-card'
import { ReservationsCard } from './reservations-card'

interface ProfileDesktopProps {
  user: UserDetailParsed
}

export function ProfileDesktop({ user }: ProfileDesktopProps): React.JSX.Element {
  const t = useTranslate()
  const sections: readonly ScrollSpySection[] = [
    {
      id: ProfileSectionIds.PERSONAL_INFO,
      label: t('profile.sections.personal_info'),
      icon: UserIcon,
      path: null,
    },
    {
      id: ProfileSectionIds.RESERVATIONS,
      label: t('profile.sections.reservations'),
      icon: GiftIcon,
      path: null,
    },
    {
      id: ProfileSectionIds.INVITATIONS,
      label: t('profile.sections.invitations'),
      icon: MailIcon,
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
    <div className="grid grid-cols-[260px_minmax(0,1fr)] items-start gap-9 py-8">
      <div className="sticky top-6 flex flex-col gap-3">
        <h1 className="text-[34px] leading-[38px]">{t('profile.title')}</h1>
        <ScrollSpyNav
          label={t('profile.nav_label')}
          sections={sections}
          initialSectionId={null}
          trailing={
            <>
              <LegalLink />
              <SendFeedbackLink />
            </>
          }
        />
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <PersonalInfoCard user={user} />
        <ReservationsCard />
        <ProfileSectionCard
          id={ProfileSectionIds.INVITATIONS}
          title={t('profile.sections.invitations')}
          kicker={t('profile.invitations.kicker')}
        >
          <MyInvitations
            layout={InvitationsLayouts.SECTION}
            isEmailVerified={user.emailVerifiedAt !== null}
          />
        </ProfileSectionCard>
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
    <Link href={AppPaths.LEGAL} className={cn(SCROLL_SPY_LINK_CLASS_NAME, '-mt-2')}>
      <BookIcon />
      {t('profile.privacy.legal_title')}
    </Link>
  )
}

function SendFeedbackLink(): React.JSX.Element {
  const t = useTranslate()
  return (
    <FeedbackLink
      request={DEFAULT_FEEDBACK_REQUEST}
      className="flex min-h-11 items-center gap-2.5 rounded-[14px] px-3.5 text-[15px] font-bold text-brand shadow-[inset_0_0_0_1.5px_var(--rule)] transition-press outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <FeedbackIcon className="size-[18px]" />
      {t('common.account_menu.send_feedback')}
    </FeedbackLink>
  )
}
