'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useTheme } from 'next-themes'
import { useState } from 'react'
import {
  BookIcon,
  DownloadIcon,
  EyeIcon,
  FeedbackIcon,
  GiftIcon,
  LockIcon,
  MailIcon,
  TrashIcon,
  UserIcon,
} from '@/components/icons'
import { ButtonRow, LinkRow, RowGroup } from '@/components/shared/row-group'
import {
  THEME_LABEL_IDS,
  resolveThemeSetting,
} from '@/components/shared/theme-picker/theme-settings'
import { LogOutButton } from '@/features/account/components/log-out-button'
import { InvitationsRow } from '@/features/collaboration/components/invitations-row'
import { ReservationsCountDetail } from '@/features/profile/components/reservations-count-detail'
import { hasPassword } from '@/features/profile/profile-user'
import { AppPaths } from '@/lib/app-paths'
import { DEFAULT_FEEDBACK_REQUEST, openFeedback } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { AppearanceSheet } from './appearance-sheet'
import { ProfileHeader } from './profile-header'

const SwitchStates = {
  ON: 'on',
  OFF: 'off',
} as const

type SwitchState = (typeof SwitchStates)[keyof typeof SwitchStates]

interface ProfileMobileProps {
  user: UserDetailParsed
}

export function ProfileMobile({ user }: ProfileMobileProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-3.5 py-4">
      <ProfileHeader user={user} />
      <RowGroup title={t('profile.groups.gifts')}>
        <LinkRow
          href={AppPaths.PROFILE_RESERVATIONS}
          icon={GiftIcon}
          label={t('profile.sections.reservations')}
          detail={<ReservationsCountDetail />}
          trailing={null}
          isDanger={false}
        />
        <InvitationsRow isEmailVerified={user.emailVerifiedAt !== null} />
      </RowGroup>
      <AccountGroup user={user} />
      <PrivacyGroup />
      <LogOutButton className="self-center text-danger shadow-none hover:bg-danger-soft" />
    </div>
  )
}

interface AccountGroupProps {
  user: UserDetailParsed
}

function AccountGroup({ user }: AccountGroupProps): React.JSX.Element {
  const t = useTranslate()
  const { theme } = useTheme()
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false)
  return (
    <RowGroup title={t('profile.groups.account')}>
      <LinkRow
        href={AppPaths.PROFILE_INFO}
        icon={UserIcon}
        label={t('profile.sections.personal_info')}
        detail={t('profile.personal_info.summary')}
        trailing={null}
        isDanger={false}
      />
      {hasPassword(user) ? (
        <LinkRow
          href={AppPaths.PROFILE_PASSWORD}
          icon={LockIcon}
          label={t('profile.sections.password')}
          detail={null}
          trailing={null}
          isDanger={false}
        />
      ) : null}
      <ButtonRow
        onClick={() => {
          setIsAppearanceOpen(true)
        }}
        icon={EyeIcon}
        label={t('profile.appearance.title')}
        detail={null}
        trailing={t(THEME_LABEL_IDS[resolveThemeSetting(theme)])}
        isDanger={false}
      />
      <LinkRow
        href={AppPaths.PROFILE_EMAILS}
        icon={MailIcon}
        label={t('profile.sections.emails')}
        detail={t('profile.emails.summary', {
          news: toSwitchState(user.emailPreferences.news),
          giftReserved: toSwitchState(user.emailPreferences.giftReserved),
        })}
        trailing={null}
        isDanger={false}
      />
      <AppearanceSheet open={isAppearanceOpen} onOpenChange={setIsAppearanceOpen} />
    </RowGroup>
  )
}

function PrivacyGroup(): React.JSX.Element {
  const t = useTranslate()
  return (
    <RowGroup title={t('profile.sections.privacy')}>
      <LinkRow
        href={AppPaths.PROFILE_PRIVACY}
        icon={DownloadIcon}
        label={t('profile.privacy.download_title')}
        detail={null}
        trailing={null}
        isDanger={false}
      />
      <LinkRow
        href={AppPaths.LEGAL}
        icon={BookIcon}
        label={t('profile.privacy.legal_title')}
        detail={t('profile.privacy.legal_summary')}
        trailing={null}
        isDanger={false}
      />
      <ButtonRow
        onClick={() => {
          openFeedback(DEFAULT_FEEDBACK_REQUEST)
        }}
        icon={FeedbackIcon}
        label={t('common.account_menu.send_feedback')}
        detail={t('profile.privacy.feedback_summary')}
        trailing={null}
        isDanger={false}
      />
      <LinkRow
        href={AppPaths.PROFILE_PRIVACY}
        icon={TrashIcon}
        label={t('profile.privacy.delete_title')}
        detail={null}
        trailing={null}
        isDanger
      />
    </RowGroup>
  )
}

function toSwitchState(isEnabled: boolean): SwitchState {
  return isEnabled ? SwitchStates.ON : SwitchStates.OFF
}
