'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import { useState } from 'react'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { getInviterName } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useInvitePreview } from '@/features/collaboration/hooks/use-invite-preview'
import { useInviteToken } from '@/features/collaboration/hooks/use-invite-token'
import { EnvelopeArt } from '@/features/auth/components/auth-art'
import { useTranslate } from '@/lib/i18n/use-translate'
import { AcceptInviteSkeleton } from './accept-invite-skeleton'
import { InviteDeclined } from './invite-declined'
import { InviteDetails } from './invite-details'
import { InviteUnavailable } from './invite-unavailable'

interface AcceptInviteScreenProps {
  isSignedIn: boolean
}

export function AcceptInviteScreen({ isSignedIn }: AcceptInviteScreenProps): React.JSX.Element {
  const t = useTranslate()
  const { token, isRead } = useInviteToken()
  const previewQuery = useInvitePreview(token)
  const inviterName = previewQuery.data === undefined ? null : getInviterName(previewQuery.data)
  return (
    <AuthShell
      backdrop={AuthBackdrops.LILAC}
      art={<EnvelopeArt />}
      desktopPanel={null}
      kicker={t('invites.accept.kicker')}
      title={
        inviterName === null
          ? t('invites.accept.title')
          : t('invites.accept.title_with_name', { name: inviterName })
      }
      backHref={null}
    >
      {isRead ? (
        <AcceptInviteContent token={token} previewQuery={previewQuery} isSignedIn={isSignedIn} />
      ) : (
        <AcceptInviteSkeleton />
      )}
    </AuthShell>
  )
}

interface AcceptInviteContentProps {
  token: string | null
  previewQuery: UseQueryResult<ReceivedInvite>
  isSignedIn: boolean
}

function AcceptInviteContent({
  token,
  previewQuery,
  isSignedIn,
}: AcceptInviteContentProps): React.JSX.Element {
  const t = useTranslate()
  const [declinedInvite, setDeclinedInvite] = useState<ReceivedInvite | null>(null)
  if (token === null) {
    return (
      <p role="alert" className="text-body">
        {t('invites.accept.invalid_link')}
      </p>
    )
  }
  if (declinedInvite !== null)
    return <InviteDeclined invite={declinedInvite} isSignedIn={isSignedIn} />
  if (previewQuery.data !== undefined) {
    return (
      <InviteDetails
        token={token}
        invite={previewQuery.data}
        isSignedIn={isSignedIn}
        onDeclined={setDeclinedInvite}
      />
    )
  }
  if (previewQuery.isError) {
    return (
      <InviteUnavailable
        error={previewQuery.error}
        isSignedIn={isSignedIn}
        isRetrying={previewQuery.isFetching}
        onRetry={() => void previewQuery.refetch()}
      />
    )
  }
  return <AcceptInviteSkeleton />
}
