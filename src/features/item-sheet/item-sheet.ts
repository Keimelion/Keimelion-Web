import { ErrorCode } from '@keimelion/sdk/enums'
import type { ListItemsUpdateRequestInput } from '@keimelion/sdk/schemas'
import { listShopOffers } from '@/features/browse/browse'
import type { ShopOffer } from '@/features/browse/browse'
import type { PublicListItem } from '@/features/public-list/public-list'
import { hasErrorCode, isConnectionError } from '@/lib/api-errors'
import type { MessageId } from '@/lib/i18n/messages'

export type ListItemChanges = Pick<
  ListItemsUpdateRequestInput,
  'customName' | 'quantityDesired' | 'creatorNote' | 'customUrl'
>

export class ItemRemovalUndoneError extends Error {
  constructor() {
    super('The removal was undone')
    this.name = 'ItemRemovalUndoneError'
  }
}

export function listWhereToBuy(listItem: PublicListItem): ShopOffer[] {
  return listShopOffers(listItem.item.sources).sort(
    (first, second) => readOfferAmount(first) - readOfferAmount(second),
  )
}

export function applyListItemChanges<ListItem extends PublicListItem>(
  listItem: ListItem,
  changes: ListItemChanges,
): ListItem {
  const customName = keepUnlessChanged(changes.customName, listItem.customName)
  return {
    ...listItem,
    quantityDesired: keepUnlessChanged(changes.quantityDesired, listItem.quantityDesired),
    creatorNote: keepUnlessChanged(changes.creatorNote, listItem.creatorNote),
    customUrl: keepUnlessChanged(changes.customUrl, listItem.customUrl),
    customName,
    name: customName ?? listItem.item.name,
  }
}

export function hasListItemChanges(listItem: PublicListItem, changes: ListItemChanges): boolean {
  const updated = applyListItemChanges(listItem, changes)
  return (
    updated.customName !== listItem.customName ||
    updated.quantityDesired !== listItem.quantityDesired ||
    updated.creatorNote !== listItem.creatorNote ||
    updated.customUrl !== listItem.customUrl
  )
}

export function resolveItemErrorId(error: unknown): MessageId {
  if (hasErrorCode(error, ErrorCode.NOT_FOUND)) return 'item_sheet.errors.not_found'
  if (hasErrorCode(error, ErrorCode.FORBIDDEN)) return 'item_sheet.errors.forbidden'
  if (hasErrorCode(error, ErrorCode.BAD_REQUEST)) return 'item_sheet.errors.invalid'
  if (hasErrorCode(error, ErrorCode.UNPROCESSABLE_ENTITY)) return 'item_sheet.errors.invalid'
  if (isConnectionError(error)) return 'item_sheet.errors.connection'
  return 'item_sheet.errors.unexpected'
}

export function isListItemGone(error: unknown): boolean {
  return hasErrorCode(error, ErrorCode.NOT_FOUND)
}

export function findShopUrl(listItem: PublicListItem): string | null {
  return listItem.customUrl ?? listWhereToBuy(listItem).find(({ url }) => url !== null)?.url ?? null
}

function readOfferAmount(offer: ShopOffer): number {
  return offer.price?.amount ?? Number.POSITIVE_INFINITY
}

function keepUnlessChanged<TValue>(change: TValue | undefined, current: TValue): TValue {
  return change === undefined ? current : change
}
