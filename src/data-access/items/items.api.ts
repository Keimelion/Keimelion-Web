import type {
  ItemsGetResponseParsed,
  ItemsListQueryInput,
  ItemsListResponseParsed,
  ItemsListTagsResponseParsed,
  ListsAddProductRequestParsed,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function fetchCatalogItems(
  query: ItemsListQueryInput,
): Promise<ItemsListResponseParsed> {
  return apiClient.items.list(query)
}

export async function fetchCatalogTags(): Promise<ItemsListTagsResponseParsed['tags']> {
  const { tags } = await apiClient.items.listTags()
  return tags
}

export async function fetchCatalogItem(itemId: string): Promise<ItemsGetResponseParsed['item']> {
  const { item } = await apiClient.items.get(itemId)
  return item
}

export async function previewItemFromUrl(sourceUrl: string): Promise<ListsAddProductRequestParsed> {
  const { draft } = await apiClient.items.previewFromUrl({ sourceUrl })
  return draft
}
