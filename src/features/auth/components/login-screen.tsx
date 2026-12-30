'use client'

import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { LoginArt } from '@/features/auth/components/auth-art'
import { AuthJourney } from '@/features/auth/components/auth-journey'
import { LoginForm } from '@/features/auth/components/login-form'
import { OauthSignIn } from '@/features/auth/components/oauth-sign-in'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import type { OauthClient } from '@/features/auth/oauth-clients'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface LoginScreenProps {
  returnPath: string | null
  signupHref: string
  legalDocuments: SignupLegalDocuments
  oauthClients: OauthClient[]
}

export function LoginScreen({
  returnPath,
  signupHref,
  legalDocuments,
  oauthClients,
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
      {oauthClients.length === 0 ? null : (
        <OauthSignIn
          clients={oauthClients}
          returnPath={returnPath}
          legalDocuments={legalDocuments}
        />
      )}
      <LoginForm returnPath={returnPath} signupHref={signupHref} />
    </AuthShell>
  )
}
