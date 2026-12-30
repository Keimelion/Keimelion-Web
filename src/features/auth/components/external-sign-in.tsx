'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { SignupTerms } from '@/features/auth/components/signup-terms'
import type { SignupLegalDocuments } from '@/features/auth/components/signup-terms'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { useExternalSignIn } from '@/features/auth/hooks/use-external-sign-in'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import { useTranslate } from '@/lib/i18n/use-translate'

const LOGO_SIZE_PX = 20

interface ExternalSignInProps {
  offeredProviders: OfferedProvider[]
  returnPath: string | null
  legalDocuments: SignupLegalDocuments
}

export function ExternalSignIn({
  offeredProviders,
  returnPath,
  legalDocuments,
}: ExternalSignInProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-3.5">
      {offeredProviders.map((offeredProvider) => (
        <ProviderButton
          key={offeredProvider.provider}
          offeredProvider={offeredProvider}
          returnPath={returnPath}
        />
      ))}
      <SignupTerms messageId="auth.external.terms" legalDocuments={legalDocuments} />
      <p className="flex items-center gap-3 text-small text-muted-foreground before:h-px before:flex-1 before:bg-rule after:h-px after:flex-1 after:bg-rule">
        {t('auth.external.or_with_email')}
      </p>
    </div>
  )
}

interface ProviderButtonProps {
  offeredProvider: OfferedProvider
  returnPath: string | null
}

function ProviderButton({ offeredProvider, returnPath }: ProviderButtonProps): React.JSX.Element {
  const t = useTranslate()
  const { isLeaving, continueWithProvider } = useExternalSignIn(offeredProvider, returnPath)
  const { name, logoPath } = EXTERNAL_PROVIDER_DETAILS[offeredProvider.provider]
  return (
    <Button
      variant="ghost"
      className="w-full bg-provider-button text-on-provider-button shadow-[inset_0_0_0_1px_var(--provider-button-rule)] hover:bg-[color-mix(in_srgb,var(--on-provider-button)_8%,var(--provider-button))]"
      isLoading={isLeaving}
      onClick={continueWithProvider}
    >
      {isLeaving ? null : (
        <Image src={logoPath} alt="" width={LOGO_SIZE_PX} height={LOGO_SIZE_PX} unoptimized />
      )}
      {t('auth.external.continue', { provider: name })}
    </Button>
  )
}
