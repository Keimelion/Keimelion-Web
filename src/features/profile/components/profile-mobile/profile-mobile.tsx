'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useTheme } from 'next-themes'
import { useState } from 'react'
import {
  BookIcon,
  DownloadIcon,
  EyeIcon,
  GiftIcon,
  LockIcon,
  MailIcon,
  TrashIcon,
  UserIcon,
} from '@/components/icons'
import {
  THEME_LABEL_IDS,
  resolveThemeSetting,
} from '@/components/shared/theme-picker/theme-settings'
import { ReservationsCountDetail } from '@/features/profile/components/reservations-count-detail'
import { hasPassword } from '@/features/profile/profile-user'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { AppearanceSheet } from './appearance-sheet'
import { ProfileHeader } from './profile-header'
import { ProfileButtonRow, ProfileGroup, ProfileLinkRow } from './profile-rows'

interface ProfileMobileProps {
  user: UserDetailParsed
}

export function ProfileMobile({ user }: ProfileMobileProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-3.5 py-4">
      <ProfileHeader user={user} />
      <ProfileGroup title={t('profile.groups.gifts')}>
        <ProfileLinkRow
          href={AppPaths.PROFILE_RESERVATIONS}
          icon={GiftIcon}
          label={t('profile.sections.reservations')}
          detail={<ReservationsCountDetail />}
          trailing={null}
          isDanger={false}
        />
        <ProfileLinkRow
          href={AppPaths.PROFILE_INVITATIONS}
          icon={MailIcon}
          label={t('profile.sections.invitations')}
          detail={null}
          trailing={null}
          isDanger={false}
        />
      </ProfileGroup>
      <AccountGroup user={user} />
      <PrivacyGroup />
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
    <ProfileGroup title={t('profile.groups.account')}>
      <ProfileLinkRow
        href={AppPaths.PROFILE_INFO}
        icon={UserIcon}
        label={t('profile.sections.personal_info')}
        detail={t('profile.personal_info.summary')}
        trailing={null}
        isDanger={false}
      />
      {hasPassword(user) ? (
        <ProfileLinkRow
          href={AppPaths.PROFILE_PASSWORD}
          icon={LockIcon}
          label={t('profile.sections.password')}
          detail={null}
          trailing={null}
          isDanger={false}
        />
      ) : null}
      <ProfileButtonRow
        onClick={() => {
          setIsAppearanceOpen(true)
        }}
        icon={EyeIcon}
        label={t('profile.appearance.title')}
        detail={null}
        trailing={t(THEME_LABEL_IDS[resolveThemeSetting(theme)])}
        isDanger={false}
      />
      <ProfileLinkRow
        href={AppPaths.PROFILE_EMAILS}
        icon={MailIcon}
        label={t('profile.sections.emails')}
        detail={
          user.isMarketingOptedIn ? t('profile.emails.summary_on') : t('profile.emails.summary_off')
        }
        trailing={null}
        isDanger={false}
      />
      <AppearanceSheet open={isAppearanceOpen} onOpenChange={setIsAppearanceOpen} />
    </ProfileGroup>
  )
}

function PrivacyGroup(): React.JSX.Element {
  const t = useTranslate()
  return (
    <ProfileGroup title={t('profile.sections.privacy')}>
      <ProfileLinkRow
        href={AppPaths.PROFILE_PRIVACY}
        icon={DownloadIcon}
        label={t('profile.privacy.download_title')}
        detail={null}
        trailing={null}
        isDanger={false}
      />
      <ProfileLinkRow
        href={AppPaths.LEGAL_NOTICE}
        icon={BookIcon}
        label={t('profile.privacy.legal_title')}
        detail={t('profile.privacy.legal_summary')}
        trailing={null}
        isDanger={false}
      />
      <ProfileLinkRow
        href={AppPaths.FEEDBACK}
        icon={MailIcon}
        label={t('common.account_menu.send_feedback')}
        detail={t('profile.privacy.feedback_summary')}
        trailing={null}
        isDanger={false}
      />
      <ProfileLinkRow
        href={AppPaths.PROFILE_PRIVACY}
        icon={TrashIcon}
        label={t('profile.privacy.delete_title')}
        detail={null}
        trailing={null}
        isDanger
      />
    </ProfileGroup>
  )
}
