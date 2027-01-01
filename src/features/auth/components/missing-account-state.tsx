'use client'

import Link from 'next/link'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { AuthBackdrops, AuthShell } from '@/components/shared/auth-shell'
import { Button } from '@/components/ui/button'
import { SignupArt } from '@/features/auth/components/auth-art'
import { STANDALONE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'
import { SignupTerms } from '@/features/auth/components/signup-terms'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { useExternalSignUp } from '@/features/auth/hooks/use-external-sign-up'
import type { MissingExternalAccount } from '@/features/auth/missing-external-account'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'
import { cn } from '@/lib/utils'

interface MissingAccountStateProps {
  provider: ExternalProvider
  missingAccount: MissingExternalAccount
  legalDocuments: SignupLegalDocuments
}

export function MissingAccountState({
  provider,
  missingAccount,
  legalDocuments,
}: MissingAccountStateProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const { createAccount, isCreating } = useExternalSignUp(provider, missingAccount)
  const loginPath = buildAuthPathKeepingReturn(AppPaths.LOGIN, missingAccount.attempt.returnPath)
  return (
    <AuthShell
      backdrop={AuthBackdrops.MUSTARD}
      art={<SignupArt />}
      desktopPanel={null}
      kicker={t('auth.external.missing_account_kicker')}
      title={t('auth.external.missing_account_title')}
      backHref={loginPath}
    >
      <div role="status" className="flex flex-col gap-2 text-body text-muted-foreground">
        <p>
          {translateRich('auth.external.missing_account_description', {
            email: missingAccount.email,
            strong: (chunks) => <strong className="wrap-anywhere text-ink">{chunks}</strong>,
          })}
        </p>
        <p>
          {t('auth.external.missing_account_hint', {
            provider: EXTERNAL_PROVIDER_DETAILS[provider].name,
          })}
        </p>
      </div>
      <Button size="lg" className="w-full" isLoading={isCreating} onClick={createAccount}>
        {t('auth.external.create_account')}
      </Button>
      <SignupTerms legalDocuments={legalDocuments} />
      <Link href={loginPath} className={cn(STANDALONE_AUTH_LINK_CLASS_NAME, 'self-center')}>
        {t('auth.external.back_to_login')}
      </Link>
    </AuthShell>
  )
}
