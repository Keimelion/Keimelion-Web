'use client'

import { useRouter } from 'next/navigation'
import { ErrorCode } from '@keimelion/sdk/enums'
import { MailIcon } from '@/components/icons'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { Button } from '@/components/ui/button'
import { ResendVerificationButton } from '@/features/auth/components/resend-verification-button'
import { ResendVerificationForm } from '@/features/auth/components/resend-verification-form'
import { useStoredUserEmail } from '@/features/auth/hooks/use-stored-user-email'
import {
  isFinalInviteError,
  resolveAcceptInviteErrorId,
} from '@/features/invites/accept-invite-errors'
import { useAcceptListInvite } from '@/features/invites/hooks/use-accept-list-invite'
import { hasErrorCode } from '@/lib/api-errors'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifySuccess } from '@/lib/notify'
import { forgetPendingInviteToken } from '@/lib/pending-invite'

interface AcceptInviteActionProps {
  token: string
}

export function AcceptInviteAction({ token }: AcceptInviteActionProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const acceptInvite = useAcceptListInvite()
  const { error } = acceptInvite
  const isEmailNotVerified = hasErrorCode(error, ErrorCode.EMAIL_NOT_VERIFIED)
  const accept = (): void => {
    acceptInvite.mutate(token, {
      onSuccess: () => {
        forgetPendingInviteToken()
        notifySuccess({ title: t('invites.accept.accepted') })
        router.replace(AppPaths.LISTS)
      },
      onError: (acceptError) => {
        if (isFinalInviteError(acceptError)) forgetPendingInviteToken()
      },
    })
  }
  return (
    <div className="flex flex-col gap-4">
      {isEmailNotVerified ? (
        <div role="alert">
          <EmailConfirmationRequired />
        </div>
      ) : null}
      <Button
        className="w-full"
        isLoading={acceptInvite.isPending || acceptInvite.isSuccess}
        onClick={accept}
      >
        {t('invites.accept.submit')}
      </Button>
      {error === null || isEmailNotVerified ? null : <AcceptInviteError error={error} />}
    </div>
  )
}

interface AcceptInviteErrorProps {
  error: Error
}

function AcceptInviteError({ error }: AcceptInviteErrorProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <p role="alert" className="text-small font-medium">
      {t(resolveAcceptInviteErrorId(error))}
    </p>
  )
}

function EmailConfirmationRequired(): React.JSX.Element {
  const t = useTranslate()
  const email = useStoredUserEmail()
  return (
    <Callout
      tone={CalloutTones.WARNING}
      title={t('invites.accept.confirm_email_title')}
      kicker={null}
      icon={MailIcon}
      action={
        email === null ? (
          <ResendVerificationForm defaultEmail="" />
        ) : (
          <ResendVerificationButton email={email} />
        )
      }
      onDismiss={null}
    >
      <span className="wrap-anywhere">
        {email === null
          ? t('invites.accept.confirm_email_description')
          : t('invites.accept.confirm_email_description_with_email', { email })}
      </span>
    </Callout>
  )
}
