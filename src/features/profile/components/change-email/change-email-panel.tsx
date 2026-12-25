'use client'

import { useState } from 'react'
import { useChangeEmailForm } from '@/features/profile/hooks/use-change-email-form'
import { ChangeEmailForm } from './change-email-form'
import { ChangeEmailSent } from './change-email-sent'

interface ChangeEmailPanelProps {
  currentEmail: string
  onDone: () => void
}

export function ChangeEmailPanel({
  currentEmail,
  onDone,
}: ChangeEmailPanelProps): React.JSX.Element {
  const [isCorrecting, setIsCorrecting] = useState(false)
  const { form, submit, isPending, sentTo, correctAddress } = useChangeEmailForm(currentEmail)
  if (sentTo !== null) {
    return (
      <ChangeEmailSent
        email={sentTo}
        onDone={onDone}
        onCorrect={() => {
          setIsCorrecting(true)
          correctAddress()
        }}
      />
    )
  }
  return (
    <ChangeEmailForm
      form={form}
      submit={submit}
      isPending={isPending}
      currentEmail={currentEmail}
      isAddressFocused={isCorrecting}
    />
  )
}
