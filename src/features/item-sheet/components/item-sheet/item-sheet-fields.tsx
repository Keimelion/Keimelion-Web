'use client'

import { MAX_QUANTITY_DESIRED } from '@keimelion/sdk/schemas'
import type { Control } from 'react-hook-form'
import { Stepper } from '@/components/shared/stepper'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { MIN_QUANTITY_DESIRED } from '@/features/add-gift/add-gift.input-schemas'
import type {
  ItemSheetOutput,
  ItemSheetValues,
} from '@/features/item-sheet/item-sheet.input-schemas'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'

export type ItemSheetControl = Control<ItemSheetValues, unknown, ItemSheetOutput>

interface FieldProps {
  control: ItemSheetControl
}

export function NameField({ control }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="name"
      render={({ field }) => (
        <FormItem className="min-w-0 flex-1">
          <FormLabel required>{t('item_sheet.name_label')}</FormLabel>
          <FormControl>
            <Input autoComplete="off" className="font-bold" {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export function QuantityField({ control }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="quantityDesired"
      render={({ field }) => (
        <FormItem className="flex-row items-center justify-between gap-3">
          <FormLabel className="text-[15px] font-bold">{t('item_sheet.quantity_label')}</FormLabel>
          <FormControl>
            <Stepper
              ref={field.ref}
              value={field.value}
              min={MIN_QUANTITY_DESIRED}
              max={MAX_QUANTITY_DESIRED}
              label={t('item_sheet.quantity_label')}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            />
          </FormControl>
        </FormItem>
      )}
    />
  )
}

export function NoteField({ control }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="creatorNote"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="item_sheet.note_label" />
          </FormLabel>
          <FormControl>
            <Input
              autoComplete="off"
              placeholder={t('item_sheet.note_placeholder')}
              className="font-hand text-xl font-semibold text-hand placeholder:font-hand"
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export function LinkField({ control }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="customUrl"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="item_sheet.details.link_label" />
          </FormLabel>
          <FormControl>
            <Input
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder={t('item_sheet.details.link_placeholder')}
              className="bg-raised"
              {...field}
            />
          </FormControl>
          <FormDescription>{t('item_sheet.details.link_hint')}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface OptionalLabelProps {
  labelId: MessageId
}

function OptionalLabel({ labelId }: OptionalLabelProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      {t(labelId)}
      <span className="font-medium text-muted-foreground">
        {t('common.separator')}
        {t('item_sheet.optional')}
      </span>
    </>
  )
}
