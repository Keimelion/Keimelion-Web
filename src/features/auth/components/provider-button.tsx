'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import type { ButtonProps } from '@/components/ui/button'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import type { ExternalSignInOptions } from '@/features/auth/external-sign-in'
import { useExternalSignIn } from '@/features/auth/hooks/use-external-sign-in'
import type { OfferedProvider } from '@/features/auth/offered-providers'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const LOGO_SIZE_PX = 18

interface ProviderButtonProps extends Pick<ButtonProps, 'size' | 'className'> {
  offeredProvider: OfferedProvider
  options: ExternalSignInOptions
  labelId: MessageId
}

export function ProviderButton({
  offeredProvider,
  options,
  labelId,
  size,
  className,
}: ProviderButtonProps): React.JSX.Element {
  const t = useTranslate()
  const { isLeaving, continueWithProvider } = useExternalSignIn(offeredProvider, options)
  const { name, logoPath } = EXTERNAL_PROVIDER_DETAILS[offeredProvider.provider]
  return (
    <Button
      variant="ghost"
      size={size}
      className={cn(
        'bg-provider-button font-medium text-on-provider-button shadow-[inset_0_0_0_1px_var(--provider-button-rule)] hover:bg-[color-mix(in_srgb,var(--on-provider-button)_8%,var(--provider-button))]',
        className,
      )}
      isLoading={isLeaving}
      onClick={continueWithProvider}
    >
      {isLeaving ? null : (
        <Image src={logoPath} alt="" width={LOGO_SIZE_PX} height={LOGO_SIZE_PX} unoptimized />
      )}
      {t(labelId, { provider: name })}
    </Button>
  )
}
