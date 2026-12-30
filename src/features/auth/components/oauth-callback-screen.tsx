'use client'

import type { OauthProvider } from '@keimelion/sdk/enums'
import { AppLink } from '@/components/shared/app-link'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { Button } from '@/components/ui/button'
import { KeyArt } from '@/features/auth/components/auth-art'
import { useOauthCallback } from '@/features/auth/hooks/use-oauth-callback'
import type { OauthSignInFailure } from '@/features/auth/hooks/use-oauth-callback'
import { OAUTH_PROVIDER_DETAILS } from '@/features/auth/oauth-providers'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface OauthCallbackScreenProps {
  provider: OauthProvider
}

export function OauthCallbackScreen({ provider }: OauthCallbackScreenProps): React.JSX.Element {
  const { failure, loginPath } = useOauthCallback(provider)
  if (failure === null) return <SigningInState />
  return (
    <FailedState
      providerName={OAUTH_PROVIDER_DETAILS[provider].name}
      failure={failure}
      loginPath={loginPath}
    />
  )
}

function SigningInState(): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.LILAC}
      art={<KeyArt />}
      desktopPanel={null}
      kicker={t('auth.oauth.signing_in_kicker')}
      title={t('auth.oauth.signing_in_title')}
      backHref={AppPaths.HOME}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t('auth.oauth.signing_in_description')}
      </p>
    </AuthShell>
  )
}

interface FailedStateProps {
  providerName: string
  failure: OauthSignInFailure
  loginPath: string
}

function FailedState({ providerName, failure, loginPath }: FailedStateProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.ROSE}
      art={<KeyArt />}
      desktopPanel={null}
      kicker={t('auth.oauth.failed_kicker')}
      title={t(failure.titleId, { provider: providerName })}
      backHref={AppPaths.HOME}
    >
      <p role="alert" className="text-body text-muted-foreground">
        {t(failure.descriptionId, { provider: providerName })}
      </p>
      <Button asChild className="w-full">
        <AppLink href={loginPath}>{t('auth.oauth.back_to_login')}</AppLink>
      </Button>
    </AuthShell>
  )
}
