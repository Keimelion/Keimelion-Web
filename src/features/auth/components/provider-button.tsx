'use client'

import Image from 'next/image'
import type { ExternalProvider } from '@keimelion/sdk/enums'
import { Button } from '@/components/ui/button'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'

const LOGO_SIZE_PX = 20

interface ProviderButtonProps {
  provider: ExternalProvider
  labelId: MessageId
  onClick: () => void
}

export function ProviderButton({
  provider,
  labelId,
  onClick,
}: ProviderButtonProps): React.JSX.Element {
  const t = useTranslate()
  const { name, logoPath } = EXTERNAL_PROVIDER_DETAILS[provider]
  return (
    <Button
      variant="ghost"
      className="w-full bg-provider-button font-medium text-on-provider-button shadow-[inset_0_0_0_1px_var(--provider-button-rule)] hover:bg-[color-mix(in_srgb,var(--on-provider-button)_8%,var(--provider-button))]"
      onClick={onClick}
    >
      <Image src={logoPath} alt="" width={LOGO_SIZE_PX} height={LOGO_SIZE_PX} unoptimized />
      {t(labelId, { provider: name })}
    </Button>
  )
}
