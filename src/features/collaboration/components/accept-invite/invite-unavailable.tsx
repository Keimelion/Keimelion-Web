'use client'

import { useEffect } from 'react'
import { ErrorState } from '@/components/shared/error-state'
import {
  isFinalInviteError,
  resolveInviteResponseErrorId,
  resolveInviteUnavailableTitleId,
} from '@/features/collaboration/collaboration-errors'
import { useTranslate } from '@/lib/i18n/use-translate'
import { forgetPendingInviteToken } from '@/lib/pending-invite'
import { InviteExitLink } from './invite-exit-link'

interface InviteUnavailableProps {
  error: Error
  isSignedIn: boolean
  isRetrying: boolean
  onRetry: () => void
}

export function InviteUnavailable({
  error,
  isSignedIn,
  isRetrying,
  onRetry,
}: InviteUnavailableProps): React.JSX.Element {
  const t = useTranslate()
  const isFinal = isFinalInviteError(error)
  useEffect(() => {
    if (isFinal) forgetPendingInviteToken()
  }, [isFinal])
  if (!isFinal) {
    return (
      <ErrorState
        title={t(resolveInviteUnavailableTitleId(error))}
        description={t(resolveInviteResponseErrorId(error))}
        error={error}
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
    )
  }
  return (
    <section role="alert" className="flex flex-col gap-3 lg:items-start">
      <h2 className="text-title">{t(resolveInviteUnavailableTitleId(error))}</h2>
      <p className="text-body text-muted-foreground">{t(resolveInviteResponseErrorId(error))}</p>
      <InviteExitLink isSignedIn={isSignedIn} />
    </section>
  )
}
