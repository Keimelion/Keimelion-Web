'use client'

import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { SignupArt } from '@/features/auth/components/auth-art'
import { AuthJourney } from '@/features/auth/components/auth-journey'
import { ExternalSignIn } from '@/features/auth/components/external-sign-in'
import { ExternalSignInAlert } from '@/features/auth/components/external-sign-in-alert'
import { ProviderDeparture } from '@/features/auth/components/provider-departure'
import { SignupForm } from '@/features/auth/components/signup-form'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import type { ExternalSignInFailure } from '@/features/auth/external-sign-in-failure'
import { useExternalSignIn } from '@/features/auth/hooks/use-external-sign-in'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SignupScreenProps {
  loginHref: string
  returnPath: string | null
  legalDocuments: SignupLegalDocuments
  offeredProviders: OfferedProvider[]
  failure: ExternalSignInFailure | null
}

export function SignupScreen({
  loginHref,
  returnPath,
  legalDocuments,
  offeredProviders,
  failure,
}: SignupScreenProps): React.JSX.Element {
  const t = useTranslate()
  const { leavingFor, continueWithProvider, cancel } = useExternalSignIn({
    returnPath,
    startPath: AppPaths.SIGNUP,
    linkingUserId: null,
  })
  return (
    <AuthShell
      backdrop={AuthBackdrops.MUSTARD}
      art={<SignupArt />}
      desktopPanel={{ backdrop: AuthBackdrops.SKY, art: <AuthJourney /> }}
      kicker={t('auth.signup.kicker')}
      title={t('auth.signup.title')}
      backHref={loginHref}
      status={
        leavingFor === null ? null : <ProviderDeparture provider={leavingFor} onCancel={cancel} />
      }
    >
      {failure === null ? null : <ExternalSignInAlert failure={failure} loginHref={loginHref} />}
      <ExternalSignIn
        offeredProviders={offeredProviders}
        terms={null}
        onContinue={continueWithProvider}
      />
      <SignupForm loginHref={loginHref} returnPath={returnPath} legalDocuments={legalDocuments} />
    </AuthShell>
  )
}
