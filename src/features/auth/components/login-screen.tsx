'use client'

import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { LoginArt } from '@/features/auth/components/auth-art'
import { AuthJourney } from '@/features/auth/components/auth-journey'
import { ExternalSignIn } from '@/features/auth/components/external-sign-in'
import { LoginForm } from '@/features/auth/components/login-form'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface LoginScreenProps {
  returnPath: string | null
  signupHref: string
  legalDocuments: SignupLegalDocuments
  offeredProviders: OfferedProvider[]
}

export function LoginScreen({
  returnPath,
  signupHref,
  legalDocuments,
  offeredProviders,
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
      {offeredProviders.length === 0 ? null : (
        <ExternalSignIn
          offeredProviders={offeredProviders}
          returnPath={returnPath}
          legalDocuments={legalDocuments}
        />
      )}
      <LoginForm returnPath={returnPath} signupHref={signupHref} />
    </AuthShell>
  )
}
