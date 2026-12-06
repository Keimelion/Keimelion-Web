'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { GiftForm } from '@/features/add-gift/components/gift-form'
import { GiftFormModes } from '@/features/add-gift/add-gift'
import type { AddGiftList } from '@/features/add-gift/components/add-gift-dialog'
import type { PublicListItem } from '@/features/public-list/public-list'

interface EditGiftDialogProps {
  list: AddGiftList
  listItem: PublicListItem
  onClose: () => void
  onRemove: () => void
}

export function EditGiftDialog({
  list,
  listItem,
  onClose,
  onRemove,
}: EditGiftDialogProps): React.JSX.Element {
  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={listItem.name}
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.WIDE}
    >
      <GiftForm
        mode={{ type: GiftFormModes.EDIT, listItem, onRemove }}
        target={{ listId: list.id, listTitle: list.title, onDone: onClose }}
        onCancel={onClose}
      />
    </ResponsiveDialog>
  )
}
