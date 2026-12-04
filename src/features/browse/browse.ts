import { ErrorCode } from '@keimelion/sdk/enums'
import type { ItemsListResponseParsed } from '@keimelion/sdk/schemas'
import { buildItemSourceClickUrl } from '@/data-access/item-sources/item-sources.api'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { getEditorRole } from '@/features/list-editor/list-editor'
import type { MyList } from '@/features/lists/my-lists'
import { hasErrorCode, isConnectionError } from '@/lib/api-errors'
import type { MessageId } from '@/lib/i18n/messages'
import { getCheapestSourcePrice } from '@/lib/item-price'
import type { ItemPrice } from '@/lib/item-price'

export type CatalogItem = ItemsListResponseParsed['items'][number]

type CatalogItemSource = CatalogItem['sources'][number]

export interface ShopOffer {
  id: string
  shopName: string | null
  price: ItemPrice | null
  url: string | null
}

const WWW_PREFIX = 'www.'

export const MIN_QUANTITY_DESIRED = 1

export const DEFAULT_QUANTITY_DESIRED = MIN_QUANTITY_DESIRED

export function getCatalogItemPrice(item: CatalogItem): ItemPrice | null {
  return getCheapestSourcePrice(item.sources)
}

export function countCatalogItemShops(item: CatalogItem): number {
  return item.sources.length
}

export function listShopOffers(item: CatalogItem): ShopOffer[] {
  return item.sources.map(toShopOffer)
}

function toShopOffer(source: CatalogItemSource): ShopOffer {
  return {
    id: source.id,
    shopName: source.shop?.name ?? readSourceHost(source.sourceUrl),
    price: getCheapestSourcePrice([source]),
    url: source.sourceUrl === null ? null : buildItemSourceClickUrl(source.id),
  }
}

function readSourceHost(sourceUrl: string | null): string | null {
  if (sourceUrl === null || !URL.canParse(sourceUrl)) return null
  const { hostname } = new URL(sourceUrl)
  return hostname.startsWith(WWW_PREFIX) ? hostname.slice(WWW_PREFIX.length) : hostname
}

export function resolveAddToListErrorId(error: unknown): MessageId {
  if (hasErrorCode(error, ErrorCode.LIST_ITEM_ALREADY_EXISTS)) return 'browse.picker.error_already'
  if (hasErrorCode(error, ErrorCode.FORBIDDEN)) return 'browse.picker.error_forbidden'
  if (hasErrorCode(error, ErrorCode.NOT_FOUND)) return 'browse.picker.error_not_found'
  return resolveRequestErrorId(error)
}

export function filterAddableLists(lists: readonly MyList[], currentUserId: string): MyList[] {
  return lists.filter((list) => getEditorRole(list, currentUserId) !== null)
}

export function resolveResumeAddErrorId(error: unknown): MessageId {
  if (hasErrorCode(error, ErrorCode.NOT_FOUND)) return 'browse.resume.error_not_found'
  return isConnectionError(error)
    ? 'browse.catalog.error_connection'
    : 'browse.catalog.error_server'
}

export function resolvePreselectedListId(
  lists: readonly MyList[],
  lastUsedListId: string | null,
): string | null {
  const lastUsedList = lists.find(({ id }) => id === lastUsedListId)
  return lastUsedList?.id ?? lists[0]?.id ?? null
}
