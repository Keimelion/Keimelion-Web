'use client'

import type { ExternalProvider } from '@keimelion/sdk/enums'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import { useTranslate } from '@/lib/i18n/use-translate'
import { UnlinkProviderForm } from './unlink-provider-form'

interface UnlinkProviderDialogProps {
  provider: ExternalProvider
  email: string
  open: boolean
  onClose: () => void
  onUnlinked: () => void
}

export function UnlinkProviderDialog({
  provider,
  email,
  open,
  onClose,
  onUnlinked,
}: UnlinkProviderDialogProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={t('profile.unlink.title', { provider: EXTERNAL_PROVIDER_DETAILS[provider].name })}
      description={t('profile.unlink.description')}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      <UnlinkProviderForm
        provider={provider}
        email={email}
        onUnlinked={onUnlinked}
        onCancel={onClose}
      />
    </ResponsiveDialog>
  )
}
