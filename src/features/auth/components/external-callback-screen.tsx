'use client'

import Link from 'next/link'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { KeyArt, SignupArt } from '@/features/auth/components/auth-art'
import { STANDALONE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'
import { ProviderButton } from '@/features/auth/components/provider-button'
import { ProviderDeparture } from '@/features/auth/components/provider-departure'
import { SignupTerms } from '@/features/auth/components/signup-terms'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { useExternalCallback } from '@/features/auth/hooks/use-external-callback'
import { useExternalSignIn } from '@/features/auth/hooks/use-external-sign-in'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'
import { cn } from '@/lib/utils'

interface ExternalCallbackScreenProps {
  offeredProvider: OfferedProvider
  legalDocuments: SignupLegalDocuments
}

export function ExternalCallbackScreen({
  offeredProvider,
  legalDocuments,
}: ExternalCallbackScreenProps): React.JSX.Element {
  const { isAccountMissing, returnPath } = useExternalCallback(offeredProvider.provider)
  if (!isAccountMissing) return <SigningInState />
  return (
    <MissingAccountState
      offeredProvider={offeredProvider}
      returnPath={returnPath}
      legalDocuments={legalDocuments}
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
      kicker={t('auth.external.signing_in_kicker')}
      title={t('auth.external.signing_in_title')}
      backHref={AppPaths.HOME}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t('auth.external.signing_in_description')}
      </p>
    </AuthShell>
  )
}

interface MissingAccountStateProps {
  offeredProvider: OfferedProvider
  returnPath: string | null
  legalDocuments: SignupLegalDocuments
}

function MissingAccountState({
  offeredProvider,
  returnPath,
  legalDocuments,
}: MissingAccountStateProps): React.JSX.Element {
  const t = useTranslate()
  const loginPath = buildAuthPathKeepingReturn(AppPaths.LOGIN, returnPath)
  const { leavingFor, continueWithProvider, cancel } = useExternalSignIn({
    returnPath,
    acceptsTerms: true,
    hasChosenAccount: true,
  })
  return (
    <AuthShell
      backdrop={AuthBackdrops.MUSTARD}
      art={<SignupArt />}
      desktopPanel={null}
      kicker={t('auth.external.missing_account_kicker')}
      title={t('auth.signup.title')}
      backHref={loginPath}
      status={
        leavingFor === null ? null : <ProviderDeparture provider={leavingFor} onCancel={cancel} />
      }
    >
      <p role="status" className="text-body text-muted-foreground">
        {t('auth.external.missing_account_description', {
          provider: EXTERNAL_PROVIDER_DETAILS[offeredProvider.provider].name,
        })}
      </p>
      <ProviderButton
        provider={offeredProvider.provider}
        labelId="auth.external.create_account"
        onClick={() => {
          continueWithProvider(offeredProvider)
        }}
      />
      <SignupTerms legalDocuments={legalDocuments} />
      <Link href={loginPath} className={cn(STANDALONE_AUTH_LINK_CLASS_NAME, 'self-center')}>
        {t('auth.external.back_to_login')}
      </Link>
    </AuthShell>
  )
}
