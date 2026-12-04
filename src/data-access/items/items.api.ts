import type {
  ItemsGetResponseParsed,
  ItemsListQueryInput,
  ItemsListResponseParsed,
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
