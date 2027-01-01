'use client'

import { ProviderButton } from '@/features/auth/components/provider-button'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ExternalSignInProps {
  offeredProviders: OfferedProvider[]
  terms: React.ReactNode
  onContinue: (offeredProvider: OfferedProvider) => void
}

export function ExternalSignIn({
  offeredProviders,
  terms,
  onContinue,
}: ExternalSignInProps): React.JSX.Element | null {
  const t = useTranslate()
  if (offeredProviders.length === 0) return null
  return (
    <>
      <div className="flex flex-col gap-2.5">
        {offeredProviders.map((offeredProvider) => (
          <ProviderButton
            key={offeredProvider.provider}
            provider={offeredProvider.provider}
            onClick={() => {
              onContinue(offeredProvider)
            }}
          />
        ))}
      </div>
      {terms}
      <p className="flex items-center gap-3.5 text-[15px] leading-6 text-muted-foreground before:h-[1.5px] before:flex-1 before:bg-rule after:h-[1.5px] after:flex-1 after:bg-rule">
        {t('auth.external.or_with_email')}
      </p>
    </>
  )
}
