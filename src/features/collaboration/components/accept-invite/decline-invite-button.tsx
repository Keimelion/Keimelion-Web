'use client'

import { useState } from 'react'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { Button } from '@/components/ui/button'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import {
  isFinalInviteError,
  resolveInviteResponseErrorId,
} from '@/features/collaboration/collaboration-errors'
import { useDeclineListInvite } from '@/features/collaboration/hooks/use-decline-list-invite'
import { useTranslate } from '@/lib/i18n/use-translate'
import { forgetPendingInviteToken } from '@/lib/pending-invite'

interface DeclineInviteButtonProps {
  token: string
  invite: ReceivedInvite
  onDeclined: (invite: ReceivedInvite) => void
}

export function DeclineInviteButton({
  token,
  invite,
  onDeclined,
}: DeclineInviteButtonProps): React.JSX.Element {
  const t = useTranslate()
  const [isConfirming, setIsConfirming] = useState(false)
  const decline = useDeclineListInvite()
  const confirmDecline = (): void => {
    decline.mutate(token, {
      onSuccess: () => {
        forgetPendingInviteToken()
        onDeclined(invite)
      },
      onError: (error) => {
        if (isFinalInviteError(error)) forgetPendingInviteToken()
      },
      onSettled: () => {
        setIsConfirming(false)
      },
    })
  }
  return (
    <>
      <Button
        variant="ghost"
        className="w-full lg:w-fit"
        onClick={() => {
          setIsConfirming(true)
        }}
      >
        {t('invites.accept.decline')}
      </Button>
      {decline.error === null ? null : (
        <p role="alert" className="text-small font-medium text-danger">
          {t(resolveInviteResponseErrorId(decline.error))}
        </p>
      )}
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={t('invites.accept.decline_title')}
        description={t('invites.accept.decline_description', { list: invite.list.title })}
        confirmLabel={t('invites.accept.decline_confirm')}
        cancelLabel={null}
        tone={ConfirmTones.DANGER}
        isPending={decline.isPending}
        onConfirm={confirmDecline}
      />
    </>
  )
}
