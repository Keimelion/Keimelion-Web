'use client'

import { MAX_QUANTITY_DESIRED } from '@keimelion/sdk/schemas'
import type { Control } from 'react-hook-form'
import { useWatch } from 'react-hook-form'
import { Stepper } from '@/components/shared/stepper'
import { Tag, TagTones } from '@/components/shared/tag'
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
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { MessageId } from '@/lib/i18n/messages'

export type GiftFormControl = Control<GiftFormValues, unknown, GiftFormOutput>

interface FieldProps {
  control: GiftFormControl
  isDisabled: boolean
}

interface NameFieldProps extends FieldProps {
  isByHand: boolean
}

export function NameField({ control, isByHand, isDisabled }: NameFieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="name"
      render={({ field }) => (
        <FormItem>
          <FormLabel required className="sr-only lg:not-sr-only">
            {t('add_gift.form.name_label')}
          </FormLabel>
          <FormControl>
            <Input
              autoComplete="off"
              placeholder={isByHand ? t('add_gift.form.name_placeholder') : undefined}
              disabled={isDisabled}
              className="h-11 font-bold lg:h-13"
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface PriceFieldProps extends FieldProps {
  shopHost: string | null
}

export function PriceField({ control, shopHost, isDisabled }: PriceFieldProps): React.JSX.Element {
  const t = useTranslate()
  const currency = useWatch({ control, name: 'currency' })
  return (
    <FormField
      control={control}
      name="price"
      render={({ field }) => (
        <FormItem>
          <FormLabel className="sr-only lg:not-sr-only">
            <OptionalLabel labelId="add_gift.form.price_label" />
          </FormLabel>
          <div className="flex min-w-0 items-center gap-2">
            <div className="relative w-32 shrink-0 lg:w-40">
              <FormControl>
                <Input
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={t('add_gift.form.price_placeholder')}
                  disabled={isDisabled}
                  className="h-11 pr-14 font-mono lg:h-13"
                  {...field}
                />
              </FormControl>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 font-mono text-small text-muted-foreground"
              >
                {currency}
              </span>
            </div>
            {shopHost === null ? null : (
              <Tag tone={TagTones.NEUTRAL} className="bg-raised">
                {shopHost}
              </Tag>
            )}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export function LinkField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="sourceUrl"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="add_gift.form.link_label" />
          </FormLabel>
          <FormControl>
            <Input
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder={t('add_gift.form.link_placeholder')}
              disabled={isDisabled}
              {...field}
            />
          </FormControl>
          <FormDescription>{t('add_gift.form.link_hint')}</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export function QuantityField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="quantityDesired"
      render={({ field }) => (
        <FormItem className="flex-row items-center justify-between gap-3">
          <FormLabel className="text-[15px] font-bold">
            {t('add_gift.form.quantity_label')}
          </FormLabel>
          <FormControl>
            <Stepper
              ref={field.ref}
              value={field.value}
              min={MIN_QUANTITY_DESIRED}
              max={MAX_QUANTITY_DESIRED}
              label={t('add_gift.form.quantity_label')}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              disabled={isDisabled}
            />
          </FormControl>
        </FormItem>
      )}
    />
  )
}

export function NoteField({ control, isDisabled }: FieldProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <FormField
      control={control}
      name="creatorNote"
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            <OptionalLabel labelId="add_gift.form.note_label" />
          </FormLabel>
          <FormControl>
            <Input
              autoComplete="off"
              placeholder={t('add_gift.form.note_placeholder')}
              disabled={isDisabled}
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

interface OptionalLabelProps {
  labelId: MessageId
}

export function OptionalLabel({ labelId }: OptionalLabelProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      {t(labelId)}
      <span className="font-medium text-muted-foreground">
        {t('common.separator')}
        {t('add_gift.form.optional')}
      </span>
    </>
  )
}
