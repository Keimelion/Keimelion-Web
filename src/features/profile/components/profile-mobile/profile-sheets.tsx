'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { AppearancePicker } from '@/components/shared/appearance-picker'
import { BottomSheet } from '@/components/shared/bottom-sheet'
import { DownloadDataButton } from '@/features/privacy/components/download-data'
import { ChangePasswordForm } from '@/features/profile/components/change-password-form'
import { EmailPreferences } from '@/features/profile/components/email-preferences'
import { PersonalInfoForm } from '@/features/profile/components/personal-info-form'
import { PhotoActions } from '@/features/profile/components/photo-actions'
import { ResetPasswordButton } from '@/features/profile/components/reset-password-button'
import { UserAvatar } from '@/features/profile/components/user-avatar'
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
  const sheetProps = (sheet: ProfileMobileSheet): Pick<ProfileSheetProps, 'open' | 'onClose'> => ({
    open: openSheet === sheet,
    onClose,
  })
  return (
    <>
      <ProfileSheet
        {...sheetProps(ProfileMobileSheets.PERSONAL_INFO)}
        title={t('profile.sections.personal_info')}
        description={null}
      >
        <div className="flex items-center gap-3.5">
          <UserAvatar user={user} className="size-[60px] text-[28px]" />
          <PhotoActions user={user} />
        </div>
        <PersonalInfoForm user={user} />
      </ProfileSheet>
      <ProfileSheet
        {...sheetProps(ProfileMobileSheets.PASSWORD)}
        title={t('profile.sections.password')}
        description={null}
      >
        <ChangePasswordForm email={user.email} onChanged={onClose} />
        <ResetPasswordButton email={user.email} />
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
