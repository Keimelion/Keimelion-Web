import { ErrorCode } from '@keimelion/sdk/enums'
import type {
  CategoryTreeNodeParsed,
  ItemsListQueryInput,
  ItemsListResponseParsed,
  ItemsListTagsResponseParsed,
} from '@keimelion/sdk/schemas'
import { buildItemSourceClickUrl } from '@/data-access/item-sources/item-sources.api'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { getEditorRole } from '@/features/list-editor/list-editor'
import type { MyList } from '@/features/lists/my-lists'
import { hasErrorCode, isConnectionError } from '@/lib/api-errors'
import {
  BROWSE_CATEGORY_PARAM,
  BROWSE_QUERY_PARAM,
  BROWSE_SORT_PARAM,
  BROWSE_TAG_PARAM,
} from '@/lib/app-paths'
import type { MessageId } from '@/lib/i18n/messages'
import { getCheapestSourcePrice } from '@/lib/item-price'
import type { ItemPrice } from '@/lib/item-price'

export type CatalogItem = Omit<ItemsListResponseParsed['items'][number], 'inMyListIds'>

export type CatalogTag = ItemsListTagsResponseParsed['tags'][number]

type CatalogItemSource = CatalogItem['sources'][number]

type OfferSource = Pick<CatalogItemSource, 'id' | 'shop' | 'sourceUrl' | 'price' | 'currency'>

export interface ShopOffer {
  id: string
  shopName: string | null
  price: ItemPrice | null
  url: string | null
}

export const BrowseSorts = {
  POPULAR: 'popular',
  NEWEST: 'newest',
} as const

export type BrowseSort = (typeof BrowseSorts)[keyof typeof BrowseSorts]

export const BROWSE_SORT_CHOICES: readonly BrowseSort[] = Object.values(BrowseSorts)

const SORT_LABEL_IDS: Readonly<Record<BrowseSort, MessageId>> = {
  [BrowseSorts.POPULAR]: 'browse.sort.popular',
  [BrowseSorts.NEWEST]: 'browse.sort.newest',
}

const TRENDING_SORT = 'trending:desc'

export interface BrowseFilters {
  query: string
  categorySlug: string | null
  tagSlug: string | null
  sort: BrowseSort
}

export const NO_BROWSE_FILTERS: BrowseFilters = {
  query: '',
  categorySlug: null,
  tagSlug: null,
  sort: BrowseSorts.POPULAR,
}

export interface FilterChoice {
  slug: string
  name: string
}

const WWW_PREFIX = 'www.'

const TOP_LEVEL_CATEGORY_DEPTH = 0

export const MIN_QUANTITY_DESIRED = 1

export const DEFAULT_QUANTITY_DESIRED = MIN_QUANTITY_DESIRED

export function getCatalogItemPrice(item: CatalogItem): ItemPrice | null {
  return getCheapestSourcePrice(item.sources)
}

export function countCatalogItemShops(item: CatalogItem): number {
  return item.sources.length
}

export function listShopOffers(sources: readonly OfferSource[]): ShopOffer[] {
  return sources.map(toShopOffer)
}

function toShopOffer(source: OfferSource): ShopOffer {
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

export function isAlreadyInListError(error: unknown): boolean {
  return hasErrorCode(error, ErrorCode.LIST_ITEM_ALREADY_EXISTS)
}

export function resolveAddToListErrorId(error: unknown): MessageId {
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

export function buildCatalogListQuery(
  filters: BrowseFilters,
  page: number,
  limit: number,
): ItemsListQueryInput {
  return {
    page,
    limit,
    ...(filters.query === '' ? {} : { query: filters.query }),
    ...(filters.categorySlug === null ? {} : { category: filters.categorySlug }),
    ...(filters.tagSlug === null ? {} : { tag: filters.tagSlug }),
    ...(filters.sort === BrowseSorts.POPULAR ? { sort: TRENDING_SORT } : {}),
  }
}

export function hasActiveFilters(filters: BrowseFilters): boolean {
  return filters.query !== '' || filters.categorySlug !== null || filters.tagSlug !== null
}

export function countActiveFilters(filters: BrowseFilters): number {
  return [filters.categorySlug, filters.tagSlug].filter((slug) => slug !== null).length
}

export function resolveSortLabelId(sort: BrowseSort): MessageId {
  return SORT_LABEL_IDS[sort]
}

export function buildBrowseSearch(current: URLSearchParams, filters: BrowseFilters): string {
  const next = new URLSearchParams(current)
  setOrDeleteParam(next, BROWSE_QUERY_PARAM, filters.query === '' ? null : filters.query)
  setOrDeleteParam(next, BROWSE_CATEGORY_PARAM, filters.categorySlug)
  setOrDeleteParam(next, BROWSE_TAG_PARAM, filters.tagSlug)
  setOrDeleteParam(
    next,
    BROWSE_SORT_PARAM,
    filters.sort === NO_BROWSE_FILTERS.sort ? null : filters.sort,
  )
  return next.toString()
}

export function listTopLevelCategories(
  categories: readonly CategoryTreeNodeParsed[],
): FilterChoice[] {
  return categories
    .filter((category) => category.depth === TOP_LEVEL_CATEGORY_DEPTH)
    .map(({ slug, name }) => ({ slug, name }))
}

function setOrDeleteParam(params: URLSearchParams, name: string, value: string | null): void {
  if (value === null) {
    params.delete(name)
    return
  }
  params.set(name, value)
}
