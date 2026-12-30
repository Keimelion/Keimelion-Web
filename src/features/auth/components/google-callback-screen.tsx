'use client'

import { AppLink } from '@/components/shared/app-link'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { Button } from '@/components/ui/button'
import { KeyArt } from '@/features/auth/components/auth-art'
import { useGoogleCallback } from '@/features/auth/hooks/use-google-callback'
import type { GoogleSignInFailure } from '@/features/auth/hooks/use-google-callback'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

export function GoogleCallbackScreen(): React.JSX.Element {
  const { failure, loginPath } = useGoogleCallback()
  if (failure !== null) return <FailedState failure={failure} loginPath={loginPath} />
  return <SigningInState />
}

function SigningInState(): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.LILAC}
      art={<KeyArt />}
      desktopPanel={null}
      kicker={t('auth.google.signing_in_kicker')}
      title={t('auth.google.signing_in_title')}
      backHref={AppPaths.HOME}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t('auth.google.signing_in_description')}
      </p>
    </AuthShell>
  )
}

interface FailedStateProps {
  failure: GoogleSignInFailure
  loginPath: string
}

function FailedState({ failure, loginPath }: FailedStateProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.ROSE}
      art={<KeyArt />}
      desktopPanel={null}
      kicker={t('auth.google.failed_kicker')}
      title={t(failure.titleId)}
      backHref={AppPaths.HOME}
    >
      <p role="alert" className="text-body text-muted-foreground">
        {t(failure.descriptionId)}
      </p>
      <Button asChild className="w-full">
        <AppLink href={loginPath}>{t('auth.google.back_to_login')}</AppLink>
      </Button>
    </AuthShell>
  )
}
