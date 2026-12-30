'use client'

import { ProviderButton } from '@/features/auth/components/provider-button'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ExternalSignInProps {
  offeredProviders: OfferedProvider[]
  returnPath: string | null
  acceptsTerms: boolean
}

export function ExternalSignIn({
  offeredProviders,
  returnPath,
  acceptsTerms,
}: ExternalSignInProps): React.JSX.Element | null {
  const t = useTranslate()
  if (offeredProviders.length === 0) return null
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-3 text-small text-muted-foreground before:h-px before:flex-1 before:bg-rule after:h-px after:flex-1 after:bg-rule">
        {t('auth.external.or')}
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        {offeredProviders.map((offeredProvider) => (
          <ProviderButton
            key={offeredProvider.provider}
            offeredProvider={offeredProvider}
            options={{ returnPath, acceptsTerms, hasChosenAccount: false }}
            labelId="auth.external.continue"
            size="sm"
          />
        ))}
      </div>
    </div>
  )
}
