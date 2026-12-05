'use client'

import { getInviterName } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useTranslate } from '@/lib/i18n/use-translate'
import { InviteCard } from './invite-card'
import { SignedInInviteActions } from './signed-in-invite-actions'
import { SignedOutInviteActions } from './signed-out-invite-actions'

interface InviteDetailsProps {
  token: string
  invite: ReceivedInvite
  isSignedIn: boolean
  onDeclined: (invite: ReceivedInvite) => void
}

export function InviteDetails({
  token,
  invite,
  isSignedIn,
  onDeclined,
}: InviteDetailsProps): React.JSX.Element {
  const t = useTranslate()
  const inviterName = getInviterName(invite)
  return (
    <>
      <InviteCard invite={invite} />
      <p className="text-[15px] leading-[22px] text-muted-foreground lg:text-[17px] lg:leading-[26px]">
        {inviterName === null
          ? t('invites.accept.what_you_can_do')
          : t('invites.accept.what_you_can_do_with_name', { name: inviterName })}
      </p>
      {isSignedIn ? (
        <SignedInInviteActions token={token} invite={invite} onDeclined={onDeclined} />
      ) : (
        <SignedOutInviteActions token={token} invite={invite} onDeclined={onDeclined} />
      )}
    </>
  )
}
