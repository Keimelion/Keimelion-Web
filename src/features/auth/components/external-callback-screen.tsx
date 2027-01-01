'use client'

import type { ExternalProvider } from '@keimelion/sdk/enums'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { KeyArt } from '@/features/auth/components/auth-art'
import { MissingAccountState } from '@/features/auth/components/missing-account-state'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { useExternalCallback } from '@/features/auth/hooks/use-external-callback'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ExternalCallbackScreenProps {
  provider: ExternalProvider
  isLinking: boolean
  legalDocuments: SignupLegalDocuments
}

export function ExternalCallbackScreen({
  provider,
  isLinking,
  legalDocuments,
}: ExternalCallbackScreenProps): React.JSX.Element {
  const t = useTranslate()
  const missingAccount = useExternalCallback(provider)
  if (missingAccount !== null) {
    return (
      <MissingAccountState
        provider={provider}
        missingAccount={missingAccount}
        legalDocuments={legalDocuments}
      />
    )
  }
  return (
    <AuthShell
      backdrop={AuthBackdrops.LILAC}
      art={<KeyArt />}
      desktopPanel={null}
      kicker={t('auth.external.signing_in_kicker')}
      title={
        isLinking
          ? t('auth.external.linking_title', { provider: EXTERNAL_PROVIDER_DETAILS[provider].name })
          : t('auth.external.signing_in_title')
      }
      backHref={AppPaths.HOME}
    >
      <p role="status" className="text-body text-muted-foreground">
        {t(
          isLinking ? 'auth.external.linking_description' : 'auth.external.signing_in_description',
        )}
      </p>
    </AuthShell>
  )
}
