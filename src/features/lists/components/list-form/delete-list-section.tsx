'use client'

import { useState } from 'react'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { useDeleteList } from '@/features/lists/hooks/use-delete-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifyError } from '@/lib/notify'
import { DangerZoneButton } from './danger-zone-button'

interface DeleteListSectionProps {
  listId: string
  listTitle: string
  onDeleted: () => void
}

export function DeleteListSection({
  listId,
  listTitle,
  onDeleted,
}: DeleteListSectionProps): React.JSX.Element {
  const t = useTranslate()
  const deleteList = useDeleteList()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const confirmDeletion = (): void => {
    deleteList.mutate(listId, {
      onSuccess: () => {
        setIsConfirmOpen(false)
        onDeleted()
      },
      onError: () => {
        notifyError({ title: t('lists.form.delete_error') })
      },
    })
  }
  return (
    <>
      <DangerZoneButton
        label={t('lists.form.delete')}
        hint={t('lists.form.delete_hint')}
        onClick={() => {
          setIsConfirmOpen(true)
        }}
      />
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={t('lists.form.delete_confirm_title', { title: listTitle })}
        description={t('lists.form.delete_confirm_description')}
        confirmLabel={t('lists.form.delete_confirm_action')}
        cancelLabel={null}
        tone={ConfirmTones.DANGER}
        isPending={deleteList.isPending}
        onConfirm={confirmDeletion}
      />
    </>
  )
}
