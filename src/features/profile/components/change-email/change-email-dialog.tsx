'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ChangeEmailPanel } from './change-email-panel'

interface ChangeEmailDialogProps {
  user: UserDetailParsed
  open: boolean
  onClose: () => void
}

export function ChangeEmailDialog({
  user,
  open,
  onClose,
}: ChangeEmailDialogProps): React.JSX.Element {
  const t = useTranslate()
  const [wasOpen, setWasOpen] = useState(open)
  const [sentTo, setSentTo] = useState<string | null>(null)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setSentTo(null)
  }
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={sentTo === null ? t('profile.email.title') : <SentTitle />}
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      {user.emailVerifiedAt === null ? (
        <p className="text-body text-muted-foreground">{t('profile.email.verify_first')}</p>
      ) : (
        <ChangeEmailPanel
          currentEmail={user.email}
          sentTo={sentTo}
          onSent={setSentTo}
          onDone={onClose}
        />
      )}
    </ResponsiveDialog>
  )
}

function SentTitle(): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="flex flex-col">
      <span className="font-hand text-[22px] leading-5 font-semibold tracking-normal text-hand">
        {t('profile.email.sent_kicker')}
      </span>{' '}
      <span>{t('profile.email.sent_title')}</span>
    </span>
  )
}
