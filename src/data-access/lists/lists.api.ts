import type {
  ListDetailParsed,
  ListsCreateRequestInput,
  ListsListQueryInput,
  ListsListResponseParsed,
  ListsUpdateRequestInput,
} from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function fetchLists(query: ListsListQueryInput): Promise<ListsListResponseParsed> {
  return apiClient.lists.list(query)
}

export async function fetchList(listId: string): Promise<ListDetailParsed> {
  const { list } = await apiClient.lists.get(listId)
  return list
}

export async function createList(input: ListsCreateRequestInput): Promise<ListDetailParsed> {
  const { list } = await apiClient.lists.create(input)
  return list
}

export interface UpdateListInput {
  listId: string
  changes: ListsUpdateRequestInput
}

export async function updateList({ listId, changes }: UpdateListInput): Promise<ListDetailParsed> {
  const { list } = await apiClient.lists.update(listId, changes)
  return list
}

export async function deleteList(listId: string): Promise<void> {
  await apiClient.lists.delete(listId)
}
