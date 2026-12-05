'use client'

import Link from 'next/link'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { AcceptInviteAction } from '@/features/invites/components/accept-invite-action'
import { useInviteToken } from '@/features/invites/hooks/use-invite-token'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { buildAuthPathKeepingReturn, buildLoginPath } from '@/lib/login-return-path'

interface AcceptInvitePanelProps {
  isSignedIn: boolean
}

export function AcceptInvitePanel({ isSignedIn }: AcceptInvitePanelProps): React.JSX.Element {
  const t = useTranslate()
  const { token, isRead } = useInviteToken()
  if (!isRead) return <Skeleton className="h-12 w-full rounded-pill" />
  if (token === null) {
    return (
      <p role="alert" className="text-body">
        {t('invites.accept.invalid_link')}
      </p>
    )
  }
  if (!isSignedIn) return <SignedOutInviteActions />
  return <AcceptInviteAction token={token} />
}

function SignedOutInviteActions(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-3">
      <p className="text-body">{t('invites.accept.sign_in_first')}</p>
      <Button asChild className="w-full">
        <Link href={buildLoginPath(AppPaths.ACCEPT_LIST_INVITE)}>{t('invites.accept.log_in')}</Link>
      </Button>
      <Button asChild variant="ghost" className="w-full">
        <Link href={buildAuthPathKeepingReturn(AppPaths.SIGNUP, AppPaths.ACCEPT_LIST_INVITE)}>
          {t('invites.accept.sign_up')}
        </Link>
      </Button>
    </div>
  )
}
