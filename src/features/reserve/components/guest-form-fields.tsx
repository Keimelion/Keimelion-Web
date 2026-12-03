'use client'

import type { Control } from 'react-hook-form'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import type {
  GuestReservationFormValues,
  GuestReservationInput,
} from '@/features/reserve/reserve.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'

interface GuestFormFieldsProps {
  control: Control<GuestReservationFormValues, unknown, GuestReservationInput>
  ownerName: string | null
  isDisabled: boolean
}

export function GuestFormFields({
  control,
  ownerName,
  isDisabled,
}: GuestFormFieldsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <FormField
        control={control}
        name="reserverName"
        render={({ field }) => (
          <FormItem>
            <FormLabel required>{t('reserve.guest.name_label')}</FormLabel>
            <FormControl>
              <Input autoComplete="given-name" disabled={isDisabled} {...field} />
            </FormControl>
            <FormDescription>
              {ownerName === null
                ? t('reserve.guest.name_hint_no_owner')
                : t('reserve.guest.name_hint', { owner: ownerName })}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="reserverEmail"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {t('reserve.guest.email_label')}
              <span className="font-medium text-muted-foreground">
                {t('common.separator')}
                {t('reserve.guest.optional')}
              </span>
            </FormLabel>
            <FormControl>
              <Input type="email" autoComplete="email" disabled={isDisabled} {...field} />
            </FormControl>
            <FormDescription>{t('reserve.guest.email_hint')}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  )
}
