import type { ListItemDetailParsed, ListItemsUpdateRequestInput } from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function updateListItem(
  listItemId: string,
  input: ListItemsUpdateRequestInput,
): Promise<ListItemDetailParsed> {
  const { listItem } = await apiClient.listItems.update(listItemId, input)
  return listItem
}

export async function updateListItemSortOrder(
  listItemId: string,
  sortOrder: number,
): Promise<ListItemDetailParsed> {
  return updateListItem(listItemId, { sortOrder })
}

export async function updateListItemQuantity(
  listItemId: string,
  quantityDesired: number,
): Promise<ListItemDetailParsed> {
  return updateListItem(listItemId, { quantityDesired })
}

export async function deleteListItem(listItemId: string): Promise<void> {
  await apiClient.listItems.delete(listItemId)
}
