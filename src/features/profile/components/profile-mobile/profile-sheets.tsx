'use client'

import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { AppearancePicker } from '@/components/shared/appearance-picker'
import { BottomSheet } from '@/components/shared/bottom-sheet'
import { DownloadDataButton } from '@/features/privacy/components/download-data'
import { EmailPreferences } from '@/features/profile/components/email-preferences'
import { LinkedAccounts } from '@/features/profile/components/linked-accounts'
import { LoginSecurity } from '@/features/profile/components/login-security'
import { PersonalInfoForm } from '@/features/profile/components/personal-info-form'
import { useLoginMethodsSentence } from '@/features/profile/hooks/use-login-methods-sentence'
import { ProfileMobileSheets } from '@/features/profile/profile-mobile-sheets'
import type { ProfileMobileSheet } from '@/features/profile/profile-mobile-sheets'
import type { LinkableProvider } from '@/features/profile/profile-user'
import { useTranslate } from '@/lib/i18n/use-translate'

const SHEET_BODY_CLASS_NAME = 'mt-[18px] flex flex-col gap-4'

interface ProfileSheetsProps {
  user: CurrentUserDetailParsed
  linkableProviders: LinkableProvider[]
  openSheet: ProfileMobileSheet | null
  onClose: () => void
}

export function ProfileSheets({
  user,
  linkableProviders,
  openSheet,
  onClose,
}: ProfileSheetsProps): React.JSX.Element {
  const t = useTranslate()
  const loginMethods = useLoginMethodsSentence(user)
  const sheetProps = (sheet: ProfileMobileSheet): Pick<ProfileSheetProps, 'open' | 'onClose'> => ({
    open: openSheet === sheet,
    onClose,
  })
  return (
    <>
      <ProfileSheet
        {...sheetProps(ProfileMobileSheets.PERSONAL_INFO)}
        title={t('profile.sections.personal_info')}
        description={t('profile.personal_info.member_since', { date: user.createdAt.getTime() })}
      >
        <PersonalInfoForm user={user} />
      </ProfileSheet>
      <ProfileSheet
        {...sheetProps(ProfileMobileSheets.SECURITY)}
        title={t('profile.security.title')}
        description={loginMethods}
      >
        <LoginSecurity user={user} onSignInChanged={onClose} />
      </ProfileSheet>
      <ProfileSheet
        {...sheetProps(ProfileMobileSheets.LINKED_ACCOUNTS)}
        title={t('profile.linked_accounts.title')}
        description={t('profile.linked_accounts.description')}
      >
        <LinkedAccounts
          user={user}
          linkableProviders={linkableProviders}
          onSignInChanged={onClose}
        />
      </ProfileSheet>
      <ProfileSheet
        {...sheetProps(ProfileMobileSheets.APPEARANCE)}
        title={t('profile.appearance.title')}
        description={null}
      >
        <AppearancePicker label={t('profile.appearance.title')} />
        <p className="text-center text-[13px] leading-[19px] text-muted-foreground">
          {t('profile.appearance.system_note')}
        </p>
      </ProfileSheet>
      <ProfileSheet
        {...sheetProps(ProfileMobileSheets.EMAILS)}
        title={t('profile.sections.emails')}
        description={null}
      >
        <EmailPreferences user={user} />
      </ProfileSheet>
      <ProfileSheet
        {...sheetProps(ProfileMobileSheets.DOWNLOAD_DATA)}
        title={t('profile.privacy.download_title')}
        description={t('privacy.download.description')}
      >
        <DownloadDataButton label={t('privacy.download.action')} size="md" />
      </ProfileSheet>
    </>
  )
}

interface ProfileSheetProps {
  open: boolean
  onClose: () => void
  title: string
  description: string | null
  children: React.ReactNode
}

function ProfileSheet({
  open,
  onClose,
  title,
  description,
  children,
}: ProfileSheetProps): React.JSX.Element {
  return (
    <BottomSheet
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={title}
      description={description}
    >
      <div className={SHEET_BODY_CLASS_NAME}>{children}</div>
    </BottomSheet>
  )
}
