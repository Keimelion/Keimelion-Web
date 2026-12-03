'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { SupportedCurrencies } from '@keimelion/sdk/enums'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import {
  buildGiftFormDefaults,
  readAlreadyInList,
  resolveGiftFormError,
  toAddGiftRequest,
} from '@/features/add-gift/add-gift'
import type { AlreadyInListMatch, GiftFormMode } from '@/features/add-gift/add-gift'
import { giftFormInputSchema } from '@/features/add-gift/add-gift.input-schemas'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import { useAddGift } from '@/features/add-gift/hooks/use-add-gift'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

export interface GiftFormTarget {
  listId: string
  listSlug: string
  onAdded: () => void
  onAlreadyInList: (match: AlreadyInListMatch) => void
}

interface GiftFormState {
  form: UseFormReturn<GiftFormValues, unknown, GiftFormOutput>
  submit: (values: GiftFormOutput) => void
  isPending: boolean
}

export function useGiftForm(mode: GiftFormMode, target: GiftFormTarget): GiftFormState {
  const addGift = useAddGift(target)
  const defaultCurrency = useCurrentUser().data?.defaultCurrency ?? SupportedCurrencies.EUR
  const form = useForm<GiftFormValues, unknown, GiftFormOutput>({
    resolver: zodResolver(giftFormInputSchema),
    mode: 'onTouched',
    defaultValues: buildGiftFormDefaults(mode, defaultCurrency),
  })
  const handleError = (error: Error, values: GiftFormOutput): void => {
    const existing = readAlreadyInList(error)
    if (existing !== null) {
      target.onAlreadyInList({
        existing,
        name: values.name,
        requestedQuantity: values.quantityDesired,
      })
      return
    }
    const { field, message } = resolveGiftFormError(error)
    form.setError(field, { message }, { shouldFocus: true })
  }
  const submit = (values: GiftFormOutput): void => {
    addGift.mutate(toAddGiftRequest(values), {
      onSuccess: () => {
        notifySuccess({ title: translate('add_gift.added', { name: values.name }) })
        target.onAdded()
      },
      onError: (error) => {
        handleError(error, values)
      },
    })
  }
  return { form, submit, isPending: addGift.isPending || addGift.isSuccess }
}
