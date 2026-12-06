import type {
  ItemsGetResponseParsed,
  ItemsListQueryInput,
  ItemsListResponseParsed,
  ListsAddProductRequestParsed,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function fetchCatalogItems(
  query: ItemsListQueryInput,
): Promise<ItemsListResponseParsed> {
  return apiClient.items.list(query)
}

export async function fetchCatalogItem(itemId: string): Promise<ItemsGetResponseParsed['item']> {
  const { item } = await apiClient.items.get(itemId)
  return item
}

export async function previewItemFromUrl(sourceUrl: string): Promise<ListsAddProductRequestParsed> {
  const { draft } = await apiClient.items.previewFromUrl({ sourceUrl })
  return draft
}
