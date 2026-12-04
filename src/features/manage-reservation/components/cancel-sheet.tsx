'use client'

import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { useTranslate } from '@/lib/i18n/use-translate'

interface CancelSheetProps {
  giftName: string
  open: boolean
  onOpenChange: (open: boolean) => void
  isPending: boolean
  onConfirm: () => void
}

export function CancelSheet({
  giftName,
  open,
  onOpenChange,
  isPending,
  onConfirm,
}: CancelSheetProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('manage_reservation.cancel.title')}
      description={t('manage_reservation.cancel.description', { gift: giftName })}
      confirmLabel={t('manage_reservation.cancel.confirm')}
      cancelLabel={t('manage_reservation.cancel.keep')}
      tone={ConfirmTones.DANGER}
      isPending={isPending}
      onConfirm={onConfirm}
    />
  )
}
