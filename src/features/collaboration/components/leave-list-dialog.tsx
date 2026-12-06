'use client'

import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { useLeaveList } from '@/features/collaboration/hooks/use-leave-list'
import { useTranslate } from '@/lib/i18n/use-translate'

interface LeaveListDialogProps {
  listId: string
  listTitle: string
  onClose: () => void
}

export function LeaveListDialog({
  listId,
  listTitle,
  onClose,
}: LeaveListDialogProps): React.JSX.Element {
  const t = useTranslate()
  const leave = useLeaveList()
  return (
    <ConfirmDialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={t('collaboration.leave.title', { list: listTitle })}
      description={t('collaboration.leave.description')}
      confirmLabel={t('collaboration.leave.confirm')}
      cancelLabel={null}
      tone={ConfirmTones.DANGER}
      isPending={leave.isPending || leave.isSuccess}
      onConfirm={() => {
        leave.mutate({ listId, listTitle }, { onError: onClose })
      }}
    />
  )
}
