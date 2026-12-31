'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { LockIcon, MailIcon } from '@/components/icons'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { ChangeEmailDialog } from '@/features/profile/components/change-email'
import { ChangePasswordDialog } from '@/features/profile/components/change-password'
import { findExternalProvider } from '@/features/profile/profile-user'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { cn } from '@/lib/utils'
import { SecurityRow } from './security-row'

const MASKED_PASSWORD = '••••••••••'

const SecurityDialogs = {
  EMAIL: 'email',
  PASSWORD: 'password',
} as const

type SecurityDialog = (typeof SecurityDialogs)[keyof typeof SecurityDialogs]

interface LoginSecurityProps {
  user: UserDetailParsed
}

export function LoginSecurity({ user }: LoginSecurityProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const [openDialog, setOpenDialog] = useState<SecurityDialog | null>(null)
  const externalProvider = findExternalProvider(user)
  const canChange = externalProvider === null
  const closeDialog = (): void => {
    setOpenDialog(null)
  }
  const renderHidden = (chunks: React.ReactNode): React.JSX.Element => (
    <span className="sr-only">{chunks}</span>
  )
  return (
    <div className="flex flex-col">
      <p className={cn('text-sm text-muted-foreground lg:-mt-3', canChange && 'max-lg:hidden')}>
        {externalProvider === null
          ? t('profile.security.description')
          : t('profile.security.description_without_password', {
              provider: EXTERNAL_PROVIDER_DETAILS[externalProvider].name,
            })}
      </p>
      <ul className="flex flex-col">
        <SecurityRow
          icon={MailIcon}
          label={t('profile.email.row_title')}
          value={user.email}
          actionLabel={translateRich('profile.email.change', { hidden: renderHidden })}
          onAction={
            canChange
              ? () => {
                  setOpenDialog(SecurityDialogs.EMAIL)
                }
              : null
          }
        />
        {canChange ? (
          <SecurityRow
            icon={LockIcon}
            label={t('profile.password.row_title')}
            value={
              <span aria-hidden="true" className="tracking-[0.15em]">
                {MASKED_PASSWORD}
              </span>
            }
            actionLabel={translateRich('profile.password.change', { hidden: renderHidden })}
            onAction={() => {
              setOpenDialog(SecurityDialogs.PASSWORD)
            }}
          />
        ) : null}
      </ul>
      <ChangeEmailDialog
        user={user}
        open={openDialog === SecurityDialogs.EMAIL}
        onClose={closeDialog}
      />
      <ChangePasswordDialog
        email={user.email}
        open={openDialog === SecurityDialogs.PASSWORD}
        onClose={closeDialog}
      />
    </div>
  )
}
