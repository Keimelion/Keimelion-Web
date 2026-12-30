'use client'

import { AppLink } from '@/components/shared/app-link'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import { KeyArt, SignupArt } from '@/features/auth/components/auth-art'
import { ProviderButton } from '@/features/auth/components/provider-button'
import { SignupTerms } from '@/features/auth/components/signup-terms'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { useExternalCallback } from '@/features/auth/hooks/use-external-callback'
import type { ExternalSignInFailure } from '@/features/auth/hooks/use-external-callback'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

interface ExternalCallbackScreenProps {
  offeredProvider: OfferedProvider
  legalDocuments: SignupLegalDocuments
}

export function ExternalCallbackScreen({
  offeredProvider,
  legalDocuments,
}: ExternalCallbackScreenProps): React.JSX.Element {
  const { isAccountMissing, failure, returnPath } = useExternalCallback(offeredProvider.provider)
  if (isAccountMissing) {
    return (
      <MissingAccountState
        offeredProvider={offeredProvider}
        returnPath={returnPath}
        legalDocuments={legalDocuments}
      />
    )
  }
  if (failure === null) return <SigningInState />
  return (
    <FailedState
      providerName={EXTERNAL_PROVIDER_DETAILS[offeredProvider.provider].name}
      failure={failure}
      returnPath={returnPath}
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
  return (
    <AuthShell
      backdrop={AuthBackdrops.MUSTARD}
      art={<SignupArt />}
      desktopPanel={null}
      kicker={t('auth.external.missing_account_kicker')}
      title={t('auth.signup.title')}
      backHref={loginPath}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t('auth.external.missing_account_description', {
          provider: EXTERNAL_PROVIDER_DETAILS[offeredProvider.provider].name,
        })}
      </p>
      <SignupTerms legalDocuments={legalDocuments} />
      <ProviderButton
        offeredProvider={offeredProvider}
        options={{ returnPath, acceptsTerms: true, hasChosenAccount: true }}
        labelId="auth.external.create_account"
        className="w-full"
      />
      <p className="text-center text-[15px]">
        <AppLink href={loginPath} className={INLINE_LINK_CLASS_NAME}>
          {t('auth.external.back_to_login')}
        </AppLink>
      </p>
    </AuthShell>
  )
}

interface FailedStateProps {
  providerName: string
  failure: ExternalSignInFailure
  returnPath: string | null
}

function FailedState({ providerName, failure, returnPath }: FailedStateProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <AuthShell
      backdrop={AuthBackdrops.ROSE}
      art={<KeyArt />}
      desktopPanel={null}
      kicker={t('auth.external.failed_kicker')}
      title={t(failure.titleId, { provider: providerName })}
      backHref={AppPaths.HOME}
    >
      <p role="alert" className="text-body text-muted-foreground">
        {t(failure.descriptionId, { provider: providerName })}
      </p>
      <Button asChild className="w-full">
        <AppLink href={buildAuthPathKeepingReturn(AppPaths.LOGIN, returnPath)}>
          {t('auth.external.back_to_login')}
        </AppLink>
      </Button>
    </AuthShell>
  )
}
