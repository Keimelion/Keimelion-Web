'use client'

import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { SignupArt } from '@/features/auth/components/auth-art'
import { AuthJourney } from '@/features/auth/components/auth-journey'
import { ExternalSignIn } from '@/features/auth/components/external-sign-in'
import { SignupForm } from '@/features/auth/components/signup-form'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SignupScreenProps {
  loginHref: string
  returnPath: string | null
  legalDocuments: SignupLegalDocuments
  offeredProviders: OfferedProvider[]
}

export function SignupScreen({
  loginHref,
  returnPath,
  legalDocuments,
  offeredProviders,
}: SignupScreenProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.MUSTARD}
      art={<SignupArt />}
      desktopPanel={{ backdrop: AuthBackdrops.SKY, art: <AuthJourney /> }}
      kicker={t('auth.signup.kicker')}
      title={t('auth.signup.title')}
      backHref={loginHref}
    >
      {offeredProviders.length === 0 ? null : (
        <ExternalSignIn
          offeredProviders={offeredProviders}
          returnPath={returnPath}
          legalDocuments={legalDocuments}
        />
      )}
      <SignupForm
        loginHref={loginHref}
        returnPath={returnPath}
        legalDocuments={offeredProviders.length === 0 ? legalDocuments : null}
      />
    </AuthShell>
  )
}
