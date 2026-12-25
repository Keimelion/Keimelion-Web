'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useTheme } from 'next-themes'
import { useState } from 'react'
import {
  BookIcon,
  DownloadIcon,
  EyeIcon,
  FeedbackIcon,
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
import { DeleteAccountDialog } from '@/features/privacy/components/delete-account'
import { ProfileMobileSheets } from '@/features/profile/profile-mobile-sheets'
import type { ProfileMobileSheet } from '@/features/profile/profile-mobile-sheets'
import { hasPassword } from '@/features/profile/profile-user'
import { AppPaths } from '@/lib/app-paths'
import { DEFAULT_FEEDBACK_REQUEST, openFeedback } from '@/lib/feedback'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ProfileHeader } from './profile-header'
import { ProfileSheets } from './profile-sheets'

const NEVER_OPENED = 0

const SwitchStates = {
  ON: 'on',
  OFF: 'off',
} as const

type SwitchState = (typeof SwitchStates)[keyof typeof SwitchStates]

interface ProfileMobileProps {
  user: UserDetailParsed
}

export function ProfileMobile({ user }: ProfileMobileProps): React.JSX.Element {
  const [openSheet, setOpenSheet] = useState<ProfileMobileSheet | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteOpenCount, setDeleteOpenCount] = useState(NEVER_OPENED)
  const openDeleteDialog = (): void => {
    setDeleteOpenCount((count) => count + 1)
    setIsDeleteOpen(true)
  }
  return (
    <div className="flex flex-col gap-3.5 py-4">
      <ProfileHeader user={user} action={<LogOutButton size="sm" />} />
      <AccountGroup user={user} onOpenSheet={setOpenSheet} />
      <PrivacyGroup onOpenSheet={setOpenSheet} onDelete={openDeleteDialog} />
      <ProfileSheets
        user={user}
        openSheet={openSheet}
        onClose={() => {
          setOpenSheet(null)
        }}
      />
      {deleteOpenCount === NEVER_OPENED ? null : (
        <DeleteAccountDialog
          key={deleteOpenCount}
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          userId={user.id}
        />
      )}
    </div>
  )
}

interface AccountGroupProps {
  user: UserDetailParsed
  onOpenSheet: (sheet: ProfileMobileSheet) => void
}

function AccountGroup({ user, onOpenSheet }: AccountGroupProps): React.JSX.Element {
  const t = useTranslate()
  const { theme } = useTheme()
  return (
    <RowGroup title={t('profile.groups.account')}>
      <ButtonRow
        onClick={() => {
          onOpenSheet(ProfileMobileSheets.PERSONAL_INFO)
        }}
        icon={UserIcon}
        label={t('profile.sections.personal_info')}
        detail={t(
          hasPassword(user)
            ? 'profile.personal_info.summary'
            : 'profile.personal_info.summary_with_email',
        )}
        trailing={null}
        isDanger={false}
      />
      {hasPassword(user) ? (
        <ButtonRow
          onClick={() => {
            onOpenSheet(ProfileMobileSheets.EMAIL_ADDRESS)
          }}
          icon={MailIcon}
          label={t('profile.email.row_title')}
          detail={user.email}
          trailing={null}
          isDanger={false}
        />
      ) : null}
      {hasPassword(user) ? (
        <ButtonRow
          onClick={() => {
            onOpenSheet(ProfileMobileSheets.PASSWORD)
          }}
          icon={LockIcon}
          label={t('profile.sections.password')}
          detail={null}
          trailing={null}
          isDanger={false}
        />
      ) : null}
      <ButtonRow
        onClick={() => {
          onOpenSheet(ProfileMobileSheets.APPEARANCE)
        }}
        icon={EyeIcon}
        label={t('profile.appearance.title')}
        detail={null}
        trailing={t(THEME_LABEL_IDS[resolveThemeSetting(theme)])}
        isDanger={false}
      />
      <ButtonRow
        onClick={() => {
          onOpenSheet(ProfileMobileSheets.EMAILS)
        }}
        icon={MailIcon}
        label={t('profile.sections.emails')}
        detail={t('profile.emails.summary', {
          news: toSwitchState(user.emailPreferences.news),
          giftReserved: toSwitchState(user.emailPreferences.giftReserved),
        })}
        trailing={null}
        isDanger={false}
      />
    </RowGroup>
  )
}

interface PrivacyGroupProps {
  onOpenSheet: (sheet: ProfileMobileSheet) => void
  onDelete: () => void
}

function PrivacyGroup({ onOpenSheet, onDelete }: PrivacyGroupProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <RowGroup title={t('profile.sections.privacy')}>
      <ButtonRow
        onClick={() => {
          onOpenSheet(ProfileMobileSheets.DOWNLOAD_DATA)
        }}
        icon={DownloadIcon}
        label={t('profile.privacy.download_title')}
        detail={null}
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
        href={AppPaths.LEGAL}
        icon={BookIcon}
        label={t('profile.privacy.legal_title')}
        detail={t('profile.privacy.legal_summary')}
        trailing={null}
        isDanger={false}
      />
      <ButtonRow
        onClick={onDelete}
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
