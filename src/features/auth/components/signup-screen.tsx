'use client'

import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { SignupArt } from '@/features/auth/components/auth-art'
import { AuthJourney } from '@/features/auth/components/auth-journey'
import { GoogleSignIn } from '@/features/auth/components/google-sign-in'
import { SignupForm } from '@/features/auth/components/signup-form'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { useTranslate } from '@/lib/i18n/use-translate'

interface SignupScreenProps {
  loginHref: string
  returnPath: string | null
  legalDocuments: SignupLegalDocuments
  googleClientId: string | null
}

export function SignupScreen({
  loginHref,
  returnPath,
  legalDocuments,
  googleClientId,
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
      {googleClientId === null ? null : (
        <GoogleSignIn
          clientId={googleClientId}
          returnPath={returnPath}
          legalDocuments={legalDocuments}
        />
      )}
      <SignupForm
        loginHref={loginHref}
        returnPath={returnPath}
        legalDocuments={googleClientId === null ? legalDocuments : null}
      />
    </AuthShell>
  )
}
