'use client'

import { useState } from 'react'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import type { EditorItem } from '@/features/list-editor/list-editor'
import { useTranslate } from '@/lib/i18n/use-translate'

interface RemoveItemDialogProps {
  listItem: EditorItem | null
  onClose: () => void
  onConfirm: (listItem: EditorItem) => void
}

export function RemoveItemDialog({
  listItem,
  onClose,
  onConfirm,
}: RemoveItemDialogProps): React.JSX.Element {
  const t = useTranslate()
  const [shownItem, setShownItem] = useState(listItem)
  if (listItem !== null && listItem !== shownItem) setShownItem(listItem)
  const name = shownItem?.name ?? ''
  return (
    <ConfirmDialog
      open={listItem !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t('lists.editor.remove_confirm.title', { name })}
      description={t('lists.editor.remove_confirm.description')}
      confirmLabel={t('item_sheet.remove')}
      cancelLabel={null}
      tone={ConfirmTones.DANGER}
      isPending={false}
      onConfirm={() => {
        if (listItem !== null) onConfirm(listItem)
      }}
    />
  )
}
