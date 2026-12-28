'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useId } from 'react'
import { AppearancePicker } from '@/components/shared/appearance-picker'
import { BottomSheet } from '@/components/shared/bottom-sheet'
import { DownloadDataButton } from '@/features/privacy/components/download-data'
import { EmailPreferences } from '@/features/profile/components/email-preferences'
import { LoginSecurity } from '@/features/profile/components/login-security'
import { PersonalInfoForm } from '@/features/profile/components/personal-info-form'
import { ProfileMobileSheets } from '@/features/profile/profile-mobile-sheets'
import type { ProfileMobileSheet } from '@/features/profile/profile-mobile-sheets'
import { useTranslate } from '@/lib/i18n/use-translate'

const SHEET_BODY_CLASS_NAME = 'mt-[18px] flex flex-col gap-4'

interface ProfileSheetsProps {
  user: UserDetailParsed
  openSheet: ProfileMobileSheet | null
  onClose: () => void
}

export function ProfileSheets({ user, openSheet, onClose }: ProfileSheetsProps): React.JSX.Element {
  const t = useTranslate()
  const securityTitleId = useId()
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
        <section
          aria-labelledby={securityTitleId}
          className="flex flex-col gap-1 border-t border-rule pt-4"
        >
          <h3 id={securityTitleId} className="text-lg leading-6">
            {t('profile.security.title')}
          </h3>
          <LoginSecurity user={user} />
        </section>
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
