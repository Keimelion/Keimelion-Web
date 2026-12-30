'use client'

import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { LoginArt } from '@/features/auth/components/auth-art'
import { AuthJourney } from '@/features/auth/components/auth-journey'
import { GoogleSignIn } from '@/features/auth/components/google-sign-in'
import { LoginForm } from '@/features/auth/components/login-form'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface LoginScreenProps {
  returnPath: string | null
  signupHref: string
  legalDocuments: SignupLegalDocuments
  googleClientId: string | null
}

export function LoginScreen({
  returnPath,
  signupHref,
  legalDocuments,
  googleClientId,
}: LoginScreenProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.LILAC}
      art={<LoginArt />}
      desktopPanel={{ backdrop: AuthBackdrops.SKY, art: <AuthJourney /> }}
      kicker={t('auth.login.kicker')}
      title={t('auth.login.title')}
      backHref={AppPaths.HOME}
    >
      {googleClientId === null ? null : (
        <GoogleSignIn
          clientId={googleClientId}
          returnPath={returnPath}
          legalDocuments={legalDocuments}
        />
      )}
      <LoginForm returnPath={returnPath} signupHref={signupHref} />
    </AuthShell>
  )
}
