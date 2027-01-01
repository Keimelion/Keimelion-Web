'use client'

import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { ChangeEmailDialog } from '@/features/profile/components/change-email'
import { ChangePasswordDialog } from '@/features/profile/components/change-password'
import { SetPasswordDialog } from '@/features/profile/components/set-password'
import { useLoginMethodsSentence } from '@/features/profile/hooks/use-login-methods-sentence'
import { useProfileRequest } from '@/features/profile/hooks/use-profile-request'
import { ConfirmedEmailRow } from './confirmed-email-row'
import { PasswordRow } from './password-row'
import { UnconfirmedEmailRow } from './unconfirmed-email-row'

const SecurityDialogs = {
  EMAIL: 'email',
  PASSWORD: 'password',
} as const

type SecurityDialog = (typeof SecurityDialogs)[keyof typeof SecurityDialogs]

interface LoginSecurityProps {
  user: CurrentUserDetailParsed
  onSignInChanged: () => void
}

export function LoginSecurity({ user, onSignInChanged }: LoginSecurityProps): React.JSX.Element {
  const [openDialog, setOpenDialog] = useState<SecurityDialog | null>(null)
  const { isPasswordRequested, clearRequest } = useProfileRequest()
  const loginMethods = useLoginMethodsSentence(user)
  const isPasswordOpen = openDialog === SecurityDialogs.PASSWORD
  const closeDialog = (): void => {
    setOpenDialog(null)
    clearRequest()
  }
  return (
    <div className="flex flex-col">
      <p className="text-sm text-muted-foreground max-lg:hidden lg:-mt-3">{loginMethods}</p>
      <ul className="flex flex-col">
        {user.emailVerifiedAt === null ? (
          <UnconfirmedEmailRow email={user.email} />
        ) : (
          <ConfirmedEmailRow
            email={user.email}
            onChange={
              user.hasPassword
                ? () => {
                    setOpenDialog(SecurityDialogs.EMAIL)
                  }
                : null
            }
          />
        )}
        <PasswordRow
          hasPassword={user.hasPassword}
          onEdit={() => {
            setOpenDialog(SecurityDialogs.PASSWORD)
          }}
        />
      </ul>
      <ChangeEmailDialog
        currentEmail={user.email}
        open={openDialog === SecurityDialogs.EMAIL}
        onClose={closeDialog}
      />
      <ChangePasswordDialog
        email={user.email}
        open={user.hasPassword && isPasswordOpen}
        onClose={closeDialog}
      />
      <SetPasswordDialog
        email={user.email}
        open={!user.hasPassword && (isPasswordOpen || isPasswordRequested)}
        onClose={closeDialog}
        onSaved={() => {
          setOpenDialog(null)
          onSignInChanged()
        }}
      />
    </div>
  )
}
