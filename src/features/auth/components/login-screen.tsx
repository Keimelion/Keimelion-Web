'use client'

import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { LoginArt } from '@/features/auth/components/auth-art'
import { AuthJourney } from '@/features/auth/components/auth-journey'
import { ExternalSignIn } from '@/features/auth/components/external-sign-in'
import { ExternalSignInAlert } from '@/features/auth/components/external-sign-in-alert'
import { LoginForm } from '@/features/auth/components/login-form'
import { ProviderDeparture } from '@/features/auth/components/provider-departure'
import type { ExternalSignInFailure } from '@/features/auth/external-sign-in-failure'
import { useExternalSignIn } from '@/features/auth/hooks/use-external-sign-in'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface LoginScreenProps {
  returnPath: string | null
  signupHref: string
  offeredProviders: OfferedProvider[]
  failure: ExternalSignInFailure | null
}

export function LoginScreen({
  returnPath,
  signupHref,
  offeredProviders,
  failure,
}: LoginScreenProps): React.JSX.Element {
  const t = useTranslate()
  const { leavingFor, continueWithProvider, cancel } = useExternalSignIn({
    returnPath,
    startPath: AppPaths.LOGIN,
    linkingUserId: null,
  })
  return (
    <AuthShell
      backdrop={AuthBackdrops.LILAC}
      art={<LoginArt />}
      desktopPanel={{ backdrop: AuthBackdrops.SKY, art: <AuthJourney /> }}
      kicker={t('auth.login.kicker')}
      title={t('auth.login.title')}
      backHref={AppPaths.HOME}
      status={
        leavingFor === null ? null : <ProviderDeparture provider={leavingFor} onCancel={cancel} />
      }
    >
      {failure === null ? null : <ExternalSignInAlert failure={failure} loginHref={null} />}
      <ExternalSignIn offeredProviders={offeredProviders} onContinue={continueWithProvider} />
      <LoginForm returnPath={returnPath} signupHref={signupHref} />
    </AuthShell>
  )
}
