'use client'

import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { useTheme } from 'next-themes'
import { useState } from 'react'
import {
  BookIcon,
  DownloadIcon,
  EyeIcon,
  FeedbackIcon,
  LinkIcon,
  LockIcon,
  MailIcon,
  TrashIcon,
  UserIcon,
} from '@/components/icons'
import { ButtonRow, LinkRow, RowGroup } from '@/components/shared/row-group'
import {
  THEME_LABEL_IDS,
  resolveThemeSetting,
} from '@/components/shared/appearance-picker/theme-settings'
import { LogOutButton } from '@/features/account/components/log-out-button'
import { formatProviderNames } from '@/features/auth/format-provider-names'
import { DeleteAccountDialog } from '@/features/privacy/components/delete-account'
import { ProfileMobileSheets } from '@/features/profile/profile-mobile-sheets'
import type { ProfileMobileSheet } from '@/features/profile/profile-mobile-sheets'
import { useProfileRequest } from '@/features/profile/hooks/use-profile-request'
import type { LinkableProvider } from '@/features/profile/profile-user'
import { AppPaths, LINKED_ACCOUNTS_FRAGMENT } from '@/lib/app-paths'
import { DEFAULT_FEEDBACK_REQUEST, openFeedback } from '@/lib/feedback'
import type { MessageId } from '@/lib/i18n/messages'
import { useLocale } from '@/lib/i18n/use-locale'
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
  user: CurrentUserDetailParsed
  linkableProviders: LinkableProvider[]
}

export function ProfileMobile({ user, linkableProviders }: ProfileMobileProps): React.JSX.Element {
  const [openSheet, setOpenSheet] = useState(readLinkedSheet)
  const { isPasswordRequested, clearRequest } = useProfileRequest()
  const requestedSheet = isPasswordRequested ? ProfileMobileSheets.SECURITY : null
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteOpenCount, setDeleteOpenCount] = useState(NEVER_OPENED)
  const openDeleteDialog = (): void => {
    setDeleteOpenCount((count) => count + 1)
    setIsDeleteOpen(true)
  }
  return (
    <div className="flex flex-col gap-3.5 py-4">
      <ProfileHeader user={user} action={<LogOutButton size="sm" />} />
      <AccountGroup user={user} linkableProviders={linkableProviders} onOpenSheet={setOpenSheet} />
      <PrivacyGroup onOpenSheet={setOpenSheet} onDelete={openDeleteDialog} />
      <ProfileSheets
        user={user}
        linkableProviders={linkableProviders}
        openSheet={openSheet ?? requestedSheet}
        onClose={() => {
          setOpenSheet(null)
          clearRequest()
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
  user: CurrentUserDetailParsed
  linkableProviders: LinkableProvider[]
  onOpenSheet: (sheet: ProfileMobileSheet) => void
}

function AccountGroup({
  user,
  linkableProviders,
  onOpenSheet,
}: AccountGroupProps): React.JSX.Element {
  const t = useTranslate()
  const locale = useLocale()
  const { theme } = useTheme()
  return (
    <RowGroup title={t('profile.groups.account')}>
      <ButtonRow
        onClick={() => {
          onOpenSheet(ProfileMobileSheets.PERSONAL_INFO)
        }}
        icon={UserIcon}
        label={t('profile.sections.personal_info')}
        detail={t('profile.personal_info.summary')}
        trailing={null}
        isDanger={false}
      />
      <ButtonRow
        onClick={() => {
          onOpenSheet(ProfileMobileSheets.SECURITY)
        }}
        icon={LockIcon}
        label={t('profile.security.title')}
        detail={t(resolveSecuritySummaryId(user))}
        trailing={null}
        isDanger={false}
      />
      {linkableProviders.length === 0 ? null : (
        <ButtonRow
          onClick={() => {
            onOpenSheet(ProfileMobileSheets.LINKED_ACCOUNTS)
          }}
          icon={LinkIcon}
          label={t('profile.linked_accounts.title')}
          detail={
            user.linkedProviders.length === 0
              ? t('profile.linked_accounts.summary_none')
              : formatProviderNames(user.linkedProviders, locale)
          }
          trailing={null}
          isDanger={false}
        />
      )}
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

function resolveSecuritySummaryId(user: CurrentUserDetailParsed): MessageId {
  if (user.emailVerifiedAt === null) return 'profile.security.summary_unconfirmed'
  if (user.hasPassword) return 'profile.security.summary'
  return 'profile.security.summary_without_password'
}

function readLinkedSheet(): ProfileMobileSheet | null {
  return window.location.hash === LINKED_ACCOUNTS_FRAGMENT
    ? ProfileMobileSheets.LINKED_ACCOUNTS
    : null
}

function toSwitchState(isEnabled: boolean): SwitchState {
  return isEnabled ? SwitchStates.ON : SwitchStates.OFF
}
