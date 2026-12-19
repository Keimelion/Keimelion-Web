'use client'

import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useTranslate } from '@/lib/i18n/use-translate'
import { InviteExitLink } from './invite-exit-link'

interface InviteDeclinedProps {
  invite: ReceivedInvite
  isSignedIn: boolean
}

export function InviteDeclined({ invite, isSignedIn }: InviteDeclinedProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <section role="status" className="flex flex-col gap-3 lg:items-start">
      <h2 className="text-title">{t('invites.accept.declined_title')}</h2>
      <p className="text-body text-muted-foreground">
        {t('invites.accept.declined_description', { list: invite.list.title })}
      </p>
      <InviteExitLink isSignedIn={isSignedIn} />
    </section>
  )
}
