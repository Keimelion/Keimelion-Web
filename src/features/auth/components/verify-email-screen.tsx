'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { AppLink } from '@/components/shared/app-link'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { FeedbackLink } from '@/components/shared/feedback-link'
import { Button } from '@/components/ui/button'
import { EnvelopeArt, VerifiedArt } from '@/features/auth/components/auth-art'
import { STANDALONE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'
import { ResendVerificationForm } from '@/features/auth/components/resend-verification-form'
import {
  EmailVerificationStatuses,
  useEmailVerificationLink,
} from '@/features/auth/hooks/use-email-verification-link'
import { useStoredUserEmail } from '@/features/auth/hooks/use-stored-user-email'
import {
  resolvePostVerificationLoginPath,
  resolvePostVerificationPath,
} from '@/features/auth/post-verification-path'
import { AppPaths } from '@/lib/app-paths'
import { buildBugFeedbackRequest } from '@/lib/feedback'
import { navigateWithFullReload } from '@/lib/full-page-navigation'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { doNothing } from '@/lib/utils'

export function VerifyEmailScreen(): React.JSX.Element {
  const { status, verifiedUserId, retry } = useEmailVerificationLink()
  switch (status) {
    case EmailVerificationStatuses.VERIFYING:
      return <VerifyingState />
    case EmailVerificationStatuses.INVALID_LINK:
      return <InvalidLinkState />
    case EmailVerificationStatuses.FAILED:
    case EmailVerificationStatuses.TOO_MANY_ATTEMPTS:
      return <FailedState status={status} onRetry={retry} />
    case EmailVerificationStatuses.SIGNING_IN:
      return <SigningInState verifiedUserId={verifiedUserId} />
    case EmailVerificationStatuses.ACCOUNT_SUSPENDED:
      return <AccountSuspendedState />
    case EmailVerificationStatuses.REDIRECTING_TO_LOGIN:
      return <RedirectingToLoginState verifiedUserId={verifiedUserId} />
    case EmailVerificationStatuses.VERIFIED_FOR_ANOTHER_ACCOUNT:
      return (
        <VerifiedState
          descriptionId="auth.verify_email.another_account_description"
          onWrapped={null}
        >
          <ContinueLink href={AppPaths.LISTS} labelId="auth.verify_email.continue" />
        </VerifiedState>
      )
    case EmailVerificationStatuses.VERIFIED:
      return <VerifiedLoginRequiredState verifiedUserId={verifiedUserId} />
    default:
      return status satisfies never
  }
}

function VerifyingState(): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.SKY}
      art={<EnvelopeArt />}
      desktopPanel={null}
      kicker={t('auth.verify_email.verifying_kicker')}
      title={t('auth.verify_email.verifying_title')}
      backHref={AppPaths.HOME}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t('auth.verify_email.verifying_description')}
      </p>
    </AuthShell>
  )
}

function InvalidLinkState(): React.JSX.Element {
  const t = useTranslate()
  const storedEmail = useStoredUserEmail()
  return (
    <AuthShell
      backdrop={AuthBackdrops.ROSE}
      art={<EnvelopeArt />}
      desktopPanel={null}
      kicker={t('auth.verify_email.invalid_kicker')}
      title={t('auth.verify_email.invalid_title')}
      backHref={AppPaths.HOME}
    >
      <p className="text-body text-muted-foreground">
        {t('auth.verify_email.invalid_description')}
      </p>
      <ResendVerificationForm key={storedEmail} defaultEmail={storedEmail ?? ''} />
    </AuthShell>
  )
}

type FailedStatus =
  typeof EmailVerificationStatuses.FAILED | typeof EmailVerificationStatuses.TOO_MANY_ATTEMPTS

interface FailedStateProps {
  status: FailedStatus
  onRetry: () => void
}

function FailedState({ status, onRetry }: FailedStateProps): React.JSX.Element {
  const t = useTranslate()
  const isRateLimited = status === EmailVerificationStatuses.TOO_MANY_ATTEMPTS
  return (
    <AuthShell
      backdrop={AuthBackdrops.ROSE}
      art={<EnvelopeArt />}
      desktopPanel={null}
      kicker={t('auth.verify_email.failed_kicker')}
      title={t(
        isRateLimited
          ? 'auth.verify_email.too_many_attempts_title'
          : 'auth.verify_email.failed_title',
      )}
      backHref={AppPaths.HOME}
    >
      <p role="alert" className="text-body text-muted-foreground">
        {t(
          isRateLimited
            ? 'auth.verify_email.too_many_attempts_description'
            : 'auth.verify_email.failed_description',
        )}
      </p>
      <Button className="w-full" onClick={onRetry}>
        {t('common.error_state.try_again')}
      </Button>
      <FeedbackLink
        request={buildBugFeedbackRequest(null)}
        className={STANDALONE_AUTH_LINK_CLASS_NAME}
      >
        {t('common.error_state.report')}
      </FeedbackLink>
    </AuthShell>
  )
}

function AccountSuspendedState(): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.ROSE}
      art={<EnvelopeArt />}
      desktopPanel={null}
      kicker={t('auth.verify_email.suspended_kicker')}
      title={t('auth.verify_email.suspended_title')}
      backHref={AppPaths.HOME}
    >
      <p role="alert" className="text-body text-muted-foreground">
        {t('auth.verify_email.suspended_description')}
      </p>
      <Button asChild variant="ghost" className="w-full">
        <AppLink href={AppPaths.HOME}>{t('auth.verify_email.suspended_back_home')}</AppLink>
      </Button>
    </AuthShell>
  )
}

interface VerifiedAccountProps {
  verifiedUserId: string | null
}

function SigningInState({ verifiedUserId }: VerifiedAccountProps): React.JSX.Element {
  const router = useRouter()
  const [nextPath] = useState(() => resolvePostVerificationPath(verifiedUserId))
  const openNextPage = useCallback(() => {
    router.replace(nextPath)
  }, [router, nextPath])
  return (
    <VerifiedState
      descriptionId={
        nextPath === AppPaths.ACCEPT_LIST_INVITE
          ? 'auth.verify_email.signing_in_invite_description'
          : 'auth.verify_email.signing_in_description'
      }
      onWrapped={openNextPage}
    >
      <ContinueLink href={nextPath} labelId="auth.verify_email.continue" />
    </VerifiedState>
  )
}

function RedirectingToLoginState({ verifiedUserId }: VerifiedAccountProps): React.JSX.Element {
  useEffect(() => {
    navigateWithFullReload(resolvePostVerificationLoginPath(verifiedUserId))
  }, [verifiedUserId])
  return (
    <VerifiedState
      descriptionId="auth.verify_email.redirecting_to_login_description"
      onWrapped={null}
    />
  )
}

function VerifiedLoginRequiredState({ verifiedUserId }: VerifiedAccountProps): React.JSX.Element {
  const [loginPath] = useState(() => resolvePostVerificationLoginPath(verifiedUserId))
  return (
    <VerifiedState descriptionId="auth.verify_email.verified_description" onWrapped={null}>
      <ContinueLink href={loginPath} labelId="auth.verify_email.log_in" />
    </VerifiedState>
  )
}

interface VerifiedStateProps {
  descriptionId: MessageId
  onWrapped: (() => void) | null
  children?: React.ReactNode
}

function VerifiedState({
  descriptionId,
  onWrapped,
  children = null,
}: VerifiedStateProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.MINT}
      art={<VerifiedArt onWrapped={onWrapped ?? doNothing} />}
      desktopPanel={null}
      kicker={t('auth.verify_email.verified_kicker')}
      title={t('auth.verify_email.verified_title')}
      backHref={AppPaths.HOME}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t(descriptionId)}
      </p>
      {children}
    </AuthShell>
  )
}

interface ContinueLinkProps {
  href: string
  labelId: MessageId
}

function ContinueLink({ href, labelId }: ContinueLinkProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button asChild className="w-full">
      <AppLink href={href}>{t(labelId)}</AppLink>
    </Button>
  )
}
