import { ItemStatuses } from '@keimelion/sdk/enums'
import type { OccasionTypeSummaryParsed, PublicListDetailParsed } from '@keimelion/sdk/schemas'
import { buildItemSourceClickUrl } from '@/data-access/item-sources/item-sources.api'
import type { ItemToAdd } from '@/features/browse/hooks/use-add-to-list'
import type { MessageId } from '@/lib/i18n/messages'
import type { TranslateFn } from '@/lib/i18n/use-translate'
import { getCheapestSourcePrice } from '@/lib/item-price'
import type { ItemPrice } from '@/lib/item-price'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'

export type PublicList = PublicListDetailParsed

export type PublicListItem = PublicList['items'][number]

export interface GiftReservation {
  reservationId: string
  token: string | null
}

type ItemSource = PublicListItem['item']['sources'][number]

export function getCheapestPrice(listItem: PublicListItem): ItemPrice | null {
  return getCheapestSourcePrice(listItem.item.sources)
}

export function isItemReserved(listItem: PublicListItem): boolean {
  return listItem.itemStatus === ItemStatuses.RESERVED
}

export function hideReservations(list: PublicList): PublicList {
  return {
    ...list,
    items: list.items.map((listItem) => ({
      ...listItem,
      itemStatus: ItemStatuses.AVAILABLE,
      quantityReservedTotal: 0,
    })),
  }
}

export function getRemainingQuantity(listItem: PublicListItem): number {
  if (isItemReserved(listItem)) return 0
  return Math.max(0, listItem.quantityDesired - listItem.quantityReservedTotal)
}

export function countReservedItems(items: readonly PublicListItem[]): number {
  return items.filter(isItemReserved).length
}

export function getShopUrl(listItem: PublicListItem): string | null {
  return getSourcesShopUrl(listItem.item.sources)
}

export function getSourcesShopUrl(sources: readonly ItemSource[]): string | null {
  const shopSource = findShopSource(sources)
  return shopSource === null ? null : buildItemSourceClickUrl(shopSource.id)
}

export function hasShopLinks(items: readonly PublicListItem[]): boolean {
  return items.some((listItem) => findShopSource(listItem.item.sources) !== null)
}

export function countShops(listItem: PublicListItem): number {
  return listItem.item.sources.length
}

export function isAddedByHand(listItem: PublicListItem): boolean {
  return listItem.item.sources.length === 0
}

export function toItemCopy(listItem: PublicListItem): ItemToAdd {
  return {
    itemId: listItem.itemId,
    customName: listItem.customName,
    customUrl: listItem.customUrl,
  }
}

const OCCASION_KICKER_IDS: ReadonlyMap<string, MessageId> = new Map<string, MessageId>([
  [OccasionSlugs.WEDDING, 'public_list.header.kicker_wedding'],
  [OccasionSlugs.BIRTH, 'public_list.header.kicker_birth'],
  [OccasionSlugs.FIRST_HOME, 'public_list.header.kicker_first_home'],
  [OccasionSlugs.BIRTHDAY, 'public_list.header.kicker_birthday'],
])

export function getOccasionKickerId(occasionSlug: string | null): MessageId {
  if (occasionSlug === null) return 'public_list.header.kicker_other'
  return OCCASION_KICKER_IDS.get(occasionSlug) ?? 'public_list.header.kicker_other'
}

interface ListKickerInput {
  isInspiration: boolean
  occasion: OccasionTypeSummaryParsed | null
}

export function translateListKicker(
  { isInspiration, occasion }: ListKickerInput,
  t: TranslateFn,
): string {
  if (!isInspiration) return t(getOccasionKickerId(occasion?.slug ?? null))
  if (occasion === null) return t('public_list.example.kicker_no_occasion')
  return t('public_list.example.kicker', { occasion: occasion.label })
}

function findShopSource(sources: readonly ItemSource[]): ItemSource | null {
  return sources
    .filter(({ sourceUrl }) => sourceUrl !== null)
    .reduce<ItemSource | null>((cheapest, source) => {
      if (cheapest === null || readPrice(source) < readPrice(cheapest)) return source
      return cheapest
    }, null)
}

function readPrice(source: ItemSource): number {
  const amount = source.price === null ? Number.NaN : Number(source.price)
  return Number.isFinite(amount) ? amount : Number.POSITIVE_INFINITY
}
