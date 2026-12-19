'use client'

import Link from 'next/link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { buildAuthPathKeepingReturn, buildLoginPath } from '@/lib/login-return-path'
import { rememberInvitedEmail } from '@/lib/pending-invite'
import { DeclineInviteButton } from './decline-invite-button'

interface SignedOutInviteActionsProps {
  token: string
  invite: ReceivedInvite
  onDeclined: (invite: ReceivedInvite) => void
}

export function SignedOutInviteActions({
  token,
  invite,
  onDeclined,
}: SignedOutInviteActionsProps): React.JSX.Element {
  const t = useTranslate()
  const rememberEmail = (): void => {
    rememberInvitedEmail(invite.invitedEmail)
  }
  return (
    <div className="flex flex-col gap-3 lg:items-start">
      <Button asChild className="w-full lg:w-fit">
        <Link
          href={buildAuthPathKeepingReturn(AppPaths.SIGNUP, AppPaths.ACCEPT_LIST_INVITE)}
          onClick={rememberEmail}
        >
          {t('invites.accept.submit')}
        </Link>
      </Button>
      <p className="text-center text-sm text-muted-foreground lg:text-left lg:text-[15px]">
        {t('invites.accept.no_account')} {t('invites.accept.have_account')}{' '}
        <Link
          href={buildLoginPath(AppPaths.ACCEPT_LIST_INVITE)}
          onClick={rememberEmail}
          className={INLINE_LINK_CLASS_NAME}
        >
          {t('invites.accept.log_in')}
        </Link>
      </p>
      <DeclineInviteButton token={token} invite={invite} onDeclined={onDeclined} />
    </div>
  )
}
