'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { useUpdateListItem } from '@/features/item-sheet/hooks/use-update-list-item'
import { hasListItemChanges } from '@/features/item-sheet/item-sheet'
import {
  itemSheetInputSchema,
  readItemSheetValues,
  toListItemChanges,
} from '@/features/item-sheet/item-sheet.input-schemas'
import type {
  ItemSheetOutput,
  ItemSheetValues,
} from '@/features/item-sheet/item-sheet.input-schemas'
import type { PublicListItem } from '@/features/public-list/public-list'

interface ItemSheetFormState {
  form: UseFormReturn<ItemSheetValues, unknown, ItemSheetOutput>
  submit: (values: ItemSheetOutput) => void
}

export function useItemSheetForm(
  listItem: PublicListItem,
  listSlug: string,
  onSaved: () => void,
): ItemSheetFormState {
  const updateListItem = useUpdateListItem(listSlug)
  const form = useForm<ItemSheetValues, unknown, ItemSheetOutput>({
    resolver: zodResolver(itemSheetInputSchema),
    mode: 'onTouched',
    defaultValues: readItemSheetValues(listItem),
  })
  const submit = (values: ItemSheetOutput): void => {
    onSaved()
    const changes = toListItemChanges(values, listItem)
    if (!hasListItemChanges(listItem, changes)) return
    updateListItem.mutate({ listItem, changes })
  }
  return { form, submit }
}
