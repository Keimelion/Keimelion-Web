'use client'

import { useState } from 'react'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { useDeleteList } from '@/features/lists/hooks/use-delete-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifyError } from '@/lib/notify'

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
      <button
        type="button"
        onClick={() => {
          setIsConfirmOpen(true)
        }}
        className="flex w-full cursor-pointer flex-col gap-0.5 rounded-field border-[1.5px] border-danger/40 p-3.5 text-left transition-press outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:w-fit lg:border-0 lg:px-2 lg:py-1"
      >
        <span className="text-[15px] font-bold text-danger">{t('lists.form.delete')}</span>
        <span className="text-[13px] leading-[18px] text-muted-foreground lg:sr-only">
          {t('lists.form.delete_hint')}
        </span>
      </button>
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
