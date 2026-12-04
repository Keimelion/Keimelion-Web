'use client'

import { useId } from 'react'
import { TrashIcon } from '@/components/icons'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { ThumbSizes } from '@/components/shared/thumb'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { MoreDetailsRow } from '@/features/item-sheet/components/more-details-row'
import { WhereToBuy } from '@/features/item-sheet/components/where-to-buy'
import { useItemSheetForm } from '@/features/item-sheet/hooks/use-item-sheet-form'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { NameField, NoteField, QuantityField } from './item-sheet-fields'

interface ItemSheetProps {
  listItem: PublicListItem
  listSlug: string
  onClose: () => void
  onRemove: (listItem: PublicListItem) => void
}

export function ItemSheet({
  listItem,
  listSlug,
  onClose,
  onRemove,
}: ItemSheetProps): React.JSX.Element {
  const formId = useId()
  const { form, submit } = useItemSheetForm(listItem, listSlug, onClose)
  return (
    <ResponsiveDialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={listItem.name}
      description={null}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        <ItemSheetActions
          formId={formId}
          onRemove={() => {
            onRemove(listItem)
          }}
        />
      }
    >
      <Form {...form}>
        <form
          id={formId}
          noValidate
          onSubmit={(event) => void form.handleSubmit(submit)(event)}
          className="flex min-w-0 flex-col gap-4"
        >
          <div className="flex min-w-0 items-end gap-3.5">
            <ItemThumb listItem={listItem} size={ThumbSizes.MD} />
            <NameField control={form.control} />
          </div>
          <QuantityField control={form.control} />
          <NoteField control={form.control} />
          <MoreDetailsRow listItem={listItem} control={form.control} />
        </form>
      </Form>
      <WhereToBuy listItem={listItem} />
    </ResponsiveDialog>
  )
}

interface ItemSheetActionsProps {
  formId: string
  onRemove: () => void
}

function ItemSheetActions({ formId, onRemove }: ItemSheetActionsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <Button variant="ghost" onClick={onRemove} className="text-danger shadow-none">
        <TrashIcon />
        {t('item_sheet.remove')}
      </Button>
      <Button type="submit" form={formId}>
        {t('item_sheet.save')}
      </Button>
    </div>
  )
}
