import type { ListItemDetailParsed } from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function updateListItemSortOrder(
  listItemId: string,
  sortOrder: number,
): Promise<ListItemDetailParsed> {
  const { listItem } = await apiClient.listItems.update(listItemId, { sortOrder })
  return listItem
}

export async function updateListItemQuantity(
  listItemId: string,
  quantityDesired: number,
): Promise<ListItemDetailParsed> {
  const { listItem } = await apiClient.listItems.update(listItemId, { quantityDesired })
  return listItem
}
