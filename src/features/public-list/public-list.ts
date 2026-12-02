import { ItemStatuses } from '@keimelion/sdk/enums'
import type { PublicListDetailParsed } from '@keimelion/sdk/schemas'
import { buildItemSourceClickUrl } from '@/data-access/item-sources/item-sources.api'
import type { MessageId } from '@/lib/i18n/messages'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'

export type PublicList = PublicListDetailParsed

export type PublicListItem = PublicList['items'][number]

type ItemSource = PublicListItem['item']['sources'][number]

export interface ItemPrice {
  amount: number
  currency: string
}

export function getCheapestPrice(listItem: PublicListItem): ItemPrice | null {
  return listItem.item.sources.reduce<ItemPrice | null>((cheapest, source) => {
    if (source.price === null) return cheapest
    const amount = Number(source.price)
    if (!Number.isFinite(amount)) return cheapest
    if (cheapest === null) return { amount, currency: source.currency }
    if (source.currency !== cheapest.currency || cheapest.amount <= amount) return cheapest
    return { amount, currency: source.currency }
  }, null)
}

export function isItemReserved(listItem: PublicListItem): boolean {
  return listItem.itemStatus === ItemStatuses.RESERVED
}

export function getRemainingQuantity(listItem: PublicListItem): number {
  if (isItemReserved(listItem)) return 0
  return Math.max(0, listItem.quantityDesired - listItem.quantityReservedTotal)
}

export function countReservedItems(items: readonly PublicListItem[]): number {
  return items.filter(isItemReserved).length
}

export function getShopUrl(listItem: PublicListItem): string | null {
  const shopSource = findShopSource(listItem)
  return shopSource === null ? null : buildItemSourceClickUrl(shopSource.id)
}

export function hasShopLinks(items: readonly PublicListItem[]): boolean {
  return items.some((listItem) => findShopSource(listItem) !== null)
}

export function countShops(listItem: PublicListItem): number {
  return listItem.item.sources.length
}

export function isAddedByHand(listItem: PublicListItem): boolean {
  return listItem.item.sources.length === 0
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

function findShopSource(listItem: PublicListItem): ItemSource | null {
  return listItem.item.sources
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
