'use client'

import { useState } from 'react'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { AlreadyInListPrompt } from '@/features/add-gift/components/already-in-list-prompt'
import { GiftForm } from '@/features/add-gift/components/gift-form'
import { GiftFormModes, readIntentLink } from '@/features/add-gift/add-gift'
import type { AddGiftIntent, AlreadyInListMatch } from '@/features/add-gift/add-gift'
import { useTranslate } from '@/lib/i18n/use-translate'

export interface AddGiftList {
  id: string
  title: string
}

interface AddGiftDialogProps {
  list: AddGiftList
  intent: AddGiftIntent
  onClose: () => void
}

export function AddGiftDialog({ list, intent, onClose }: AddGiftDialogProps): React.JSX.Element {
  const t = useTranslate()
  const [alreadyInList, setAlreadyInList] = useState<AlreadyInListMatch | null>(null)
  const isAlreadyInList = alreadyInList !== null
  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={isAlreadyInList ? t('add_gift.already.title') : t('add_gift.title')}
      description={null}
      footer={null}
      size={isAlreadyInList ? ResponsiveDialogSizes.DEFAULT : ResponsiveDialogSizes.WIDE}
    >
      {isAlreadyInList ? (
        <AlreadyInListPrompt match={alreadyInList} listId={list.id} onDone={onClose} />
      ) : (
        <GiftForm
          mode={{
            type: GiftFormModes.CREATE,
            initialLink: readIntentLink(intent),
            onAlreadyInList: setAlreadyInList,
          }}
          target={{ listId: list.id, listTitle: list.title, onDone: onClose }}
          onCancel={onClose}
        />
      )}
    </ResponsiveDialog>
  )
}
