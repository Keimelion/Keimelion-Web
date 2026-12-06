'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { SupportedCurrencies } from '@keimelion/sdk/enums'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import {
  buildGiftFormDefaults,
  GiftFormModes,
  readAlreadyInList,
  resolveGiftFormError,
  toAddGiftRequest,
  toListItemChanges,
} from '@/features/add-gift/add-gift'
import type { AlreadyInListMatch, GiftFormMode } from '@/features/add-gift/add-gift'
import { giftFormInputSchema } from '@/features/add-gift/add-gift.input-schemas'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import { useAddGift } from '@/features/add-gift/hooks/use-add-gift'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { askAboutMoment } from '@/features/feedback/feedback-moments'
import { useUpdateListItem } from '@/features/item-sheet/hooks/use-update-list-item'
import { hasListItemChanges } from '@/features/item-sheet/item-sheet'
import { FeedbackMoments } from '@/lib/feedback'
import { translate } from '@/lib/i18n/translate'
import { notifyHighlight } from '@/lib/notify'

export interface GiftFormTarget {
  listId: string
  listTitle: string
  onDone: () => void
}

type GiftForm = UseFormReturn<GiftFormValues, unknown, GiftFormOutput>

interface GiftFormState {
  form: GiftForm
  submit: (values: GiftFormOutput) => void
  isPending: boolean
}

export function useGiftForm(mode: GiftFormMode, target: GiftFormTarget): GiftFormState {
  const defaultCurrency = useCurrentUser().data?.defaultCurrency ?? SupportedCurrencies.EUR
  const form = useForm<GiftFormValues, unknown, GiftFormOutput>({
    resolver: zodResolver(giftFormInputSchema),
    mode: 'onTouched',
    defaultValues: buildGiftFormDefaults(mode, defaultCurrency),
  })
  const createGift = useCreateGift(form, target)
  const updateListItem = useUpdateListItem(target.listId)
  const submit = (values: GiftFormOutput): void => {
    if (mode.type === GiftFormModes.CREATE) {
      createGift.mutate(values, mode.onAlreadyInList)
      return
    }
    target.onDone()
    const changes = toListItemChanges(values, mode.listItem)
    if (!hasListItemChanges(mode.listItem, changes)) return
    updateListItem.mutate({ listItem: mode.listItem, changes })
  }
  return { form, submit, isPending: createGift.isPending }
}

interface CreateGift {
  mutate: (values: GiftFormOutput, onAlreadyInList: (match: AlreadyInListMatch) => void) => void
  isPending: boolean
}

function useCreateGift(form: GiftForm, target: GiftFormTarget): CreateGift {
  const addGift = useAddGift(target.listId)
  const mutate: CreateGift['mutate'] = (values, onAlreadyInList) => {
    addGift.mutate(toAddGiftRequest(values), {
      onSuccess: () => {
        notifyHighlight({
          title: translate('add_gift.added', { name: values.name }),
          description: translate('add_gift.added_to', { title: target.listTitle }),
        })
        if (values.sourceUrl !== '') askAboutMoment(FeedbackMoments.FIRST_GIFT_FROM_LINK)
        target.onDone()
      },
      onError: (error) => {
        const existing = readAlreadyInList(error)
        if (existing !== null) {
          onAlreadyInList({
            existing,
            name: values.name,
            requestedQuantity: values.quantityDesired,
          })
          return
        }
        const { field, message } = resolveGiftFormError(error)
        form.setError(field, { message }, { shouldFocus: true })
      },
    })
  }
  return { mutate, isPending: addGift.isPending || addGift.isSuccess }
}
