'use client'

import { useRouter } from 'next/navigation'
import { ErrorCode } from '@keimelion/sdk/enums'
import { MailIcon } from '@/components/icons'
import { Callout, CalloutTones } from '@/components/shared/callout'
import { Button } from '@/components/ui/button'
import { useLogout } from '@/features/account/hooks/use-logout'
import { ResendVerificationButton } from '@/features/auth/components/resend-verification-button'
import { ResendVerificationForm } from '@/features/auth/components/resend-verification-form'
import { useStoredUserEmail } from '@/features/auth/hooks/use-stored-user-email'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import {
  isFinalInviteError,
  resolveInviteResponseErrorId,
} from '@/features/collaboration/collaboration-errors'
import { useAcceptListInvite } from '@/features/collaboration/hooks/use-accept-list-invite'
import { hasErrorCode } from '@/lib/api-errors'
import { AppPaths, buildListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifySuccess } from '@/lib/notify'
import { buildLoginPath } from '@/lib/login-return-path'
import { forgetPendingInviteToken, handOverPendingInvite } from '@/lib/pending-invite'
import { DeclineInviteButton } from './decline-invite-button'

interface SignedInInviteActionsProps {
  token: string
  invite: ReceivedInvite
  onDeclined: (invite: ReceivedInvite) => void
}

export function SignedInInviteActions({
  token,
  invite,
  onDeclined,
}: SignedInInviteActionsProps): React.JSX.Element {
  const email = useStoredUserEmail()
  if (email !== null && email.toLowerCase() !== invite.invitedEmail.toLowerCase()) {
    return <OtherAccountNotice email={email} invitedEmail={invite.invitedEmail} />
  }
  return (
    <div className="flex flex-col gap-3 lg:items-start">
      <AcceptInviteButton token={token} invite={invite} />
      <DeclineInviteButton token={token} invite={invite} onDeclined={onDeclined} />
    </div>
  )
}

interface AcceptInviteButtonProps {
  token: string
  invite: ReceivedInvite
}

function AcceptInviteButton({ token, invite }: AcceptInviteButtonProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const acceptInvite = useAcceptListInvite()
  const { error } = acceptInvite
  const isEmailNotVerified = hasErrorCode(error, ErrorCode.EMAIL_NOT_VERIFIED)
  const accept = (): void => {
    acceptInvite.mutate(token, {
      onSuccess: ({ invite: membership }) => {
        forgetPendingInviteToken()
        notifySuccess({ title: t('collaboration.invitations.joined', { list: invite.list.title }) })
        router.replace(buildListPath(membership.listId))
      },
      onError: (acceptError) => {
        if (isFinalInviteError(acceptError)) forgetPendingInviteToken()
      },
    })
  }
  return (
    <>
      {isEmailNotVerified ? (
        <div role="alert" className="w-full">
          <EmailConfirmationRequired />
        </div>
      ) : null}
      <Button
        className="w-full lg:w-fit"
        isLoading={acceptInvite.isPending || acceptInvite.isSuccess}
        onClick={accept}
      >
        {t('invites.accept.submit')}
      </Button>
      {error === null || isEmailNotVerified ? null : (
        <p role="alert" className="text-small font-medium text-danger">
          {t(resolveInviteResponseErrorId(error))}
        </p>
      )}
    </>
  )
}

interface OtherAccountNoticeProps {
  email: string
  invitedEmail: string
}

function OtherAccountNotice({ email, invitedEmail }: OtherAccountNoticeProps): React.JSX.Element {
  const t = useTranslate()
  const logout = useLogout({
    path: buildLoginPath(AppPaths.ACCEPT_LIST_INVITE),
    keepsPendingInvite: true,
  })
  const switchAccount = (): void => {
    handOverPendingInvite(invitedEmail)
    logout.mutate()
  }
  return (
    <Callout
      tone={CalloutTones.WARNING}
      title={t('invites.accept.other_account_title', { invitedEmail })}
      kicker={null}
      icon={MailIcon}
      action={
        <Button
          variant="ghost"
          size="sm"
          className="self-start"
          isLoading={logout.isPending || logout.isSuccess}
          onClick={switchAccount}
        >
          {t('invites.accept.switch_account')}
        </Button>
      }
      onDismiss={null}
    >
      <span className="wrap-anywhere">
        {t('invites.accept.other_account_description', { email, invitedEmail })}
      </span>
    </Callout>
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
