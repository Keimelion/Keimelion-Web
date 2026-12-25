'use client'

import { AppLink } from '@/components/shared/app-link'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { FormRootError } from '@/components/shared/form-root-error'
import { Button } from '@/components/ui/button'
import { EnvelopeArt, VerifiedArt } from '@/features/auth/components/auth-art'
import {
  EmailChangeStatuses,
  useEmailChangeLink,
} from '@/features/auth/hooks/use-email-change-link'
import { AppPaths } from '@/lib/app-paths'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { doNothing } from '@/lib/utils'

export function ConfirmEmailChangeScreen(): React.JSX.Element {
  const { status, errorId, isPending, confirm } = useEmailChangeLink()
  switch (status) {
    case EmailChangeStatuses.TO_CONFIRM:
      return <ToConfirmState errorId={errorId} isPending={isPending} onConfirm={confirm} />
    case EmailChangeStatuses.CHANGED:
      return <ChangedState />
    case EmailChangeStatuses.INVALID_LINK:
      return (
        <UnchangedState
          titleId="auth.confirm_email_change.invalid_title"
          descriptionId="auth.confirm_email_change.invalid_description"
        />
      )
    case EmailChangeStatuses.ADDRESS_TAKEN:
      return (
        <UnchangedState
          titleId="auth.confirm_email_change.taken_title"
          descriptionId="auth.confirm_email_change.taken_description"
        />
      )
    default:
      return status satisfies never
  }
}

interface ToConfirmStateProps {
  errorId: MessageId | null
  isPending: boolean
  onConfirm: () => void
}

function ToConfirmState({ errorId, isPending, onConfirm }: ToConfirmStateProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.SKY}
      art={<EnvelopeArt />}
      desktopPanel={null}
      kicker={t('auth.confirm_email_change.kicker')}
      title={t('auth.confirm_email_change.title')}
      backHref={AppPaths.HOME}
    >
      <p className="text-body text-muted-foreground">
        {t('auth.confirm_email_change.description')}
      </p>
      <FormRootError message={errorId === null ? undefined : t(errorId)} />
      <Button className="w-full" isLoading={isPending} onClick={onConfirm}>
        {t('auth.confirm_email_change.submit')}
      </Button>
    </AuthShell>
  )
}

function ChangedState(): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.MINT}
      art={<VerifiedArt onWrapped={doNothing} />}
      desktopPanel={null}
      kicker={t('auth.confirm_email_change.changed_kicker')}
      title={t('auth.confirm_email_change.changed_title')}
      backHref={AppPaths.HOME}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t('auth.confirm_email_change.changed_description')}
      </p>
      <Button asChild className="w-full">
        <AppLink href={AppPaths.LOGIN}>{t('auth.confirm_email_change.log_in')}</AppLink>
      </Button>
    </AuthShell>
  )
}

interface UnchangedStateProps {
  titleId: MessageId
  descriptionId: MessageId
}

function UnchangedState({ titleId, descriptionId }: UnchangedStateProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.ROSE}
      art={<EnvelopeArt />}
      desktopPanel={null}
      kicker={t('auth.confirm_email_change.invalid_kicker')}
      title={t(titleId)}
      backHref={AppPaths.HOME}
    >
      <p role="alert" className="text-body text-muted-foreground">
        {t(descriptionId)}
      </p>
      <Button asChild className="w-full">
        <AppLink href={AppPaths.PROFILE}>{t('auth.confirm_email_change.back_to_profile')}</AppLink>
      </Button>
    </AuthShell>
  )
}
