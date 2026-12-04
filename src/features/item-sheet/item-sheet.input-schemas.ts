import { MAX_QUANTITY_DESIRED } from '@keimelion/sdk/schemas'
import { z } from 'zod'
import {
  creatorNoteSchema,
  giftNameSchema,
  MIN_QUANTITY_DESIRED,
  optionalProductUrlSchema,
  parseProductUrl,
} from '@/features/add-gift/add-gift.input-schemas'
import type { ListItemChanges } from '@/features/item-sheet/item-sheet'
import type { PublicListItem } from '@/features/public-list/public-list'

export const itemSheetInputSchema = z.object({
  name: giftNameSchema,
  quantityDesired: z.number().int().min(MIN_QUANTITY_DESIRED).max(MAX_QUANTITY_DESIRED),
  creatorNote: creatorNoteSchema,
  customUrl: optionalProductUrlSchema,
})

export type ItemSheetValues = z.input<typeof itemSheetInputSchema>

export type ItemSheetOutput = z.output<typeof itemSheetInputSchema>

export function readItemSheetValues(listItem: PublicListItem): ItemSheetValues {
  return {
    name: listItem.name,
    quantityDesired: listItem.quantityDesired,
    creatorNote: listItem.creatorNote ?? '',
    customUrl: listItem.customUrl ?? '',
  }
}

export function toListItemChanges(
  values: ItemSheetOutput,
  listItem: PublicListItem,
): ListItemChanges {
  return {
    customName: values.name === listItem.item.name ? null : values.name,
    quantityDesired: values.quantityDesired,
    creatorNote: values.creatorNote === '' ? null : values.creatorNote,
    customUrl: parseProductUrl(values.customUrl),
  }
}
