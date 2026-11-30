import type {
  ListDetailParsed,
  ListsListQueryInput,
  ListsListResponseParsed,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function fetchLists(query: ListsListQueryInput): Promise<ListsListResponseParsed> {
  return apiClient.lists.list(query)
}

export async function fetchList(listId: string): Promise<ListDetailParsed> {
  const { list } = await apiClient.lists.get(listId)
  return list
}
