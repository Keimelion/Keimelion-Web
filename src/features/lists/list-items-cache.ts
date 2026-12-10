import type { QueryClient } from '@tanstack/react-query'
import type { ListItemDetailParsed } from '@keimelion/sdk/schemas'
import type { EditorItem, EditorItems } from '@/features/list-editor/list-editor'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'

export type GiftProduct = EditorItem['item']

export async function putGiftInCache(
  queryClient: QueryClient,
  listItem: ListItemDetailParsed,
  product: GiftProduct,
): Promise<void> {
  const queryKey = buildListItemsQueryKey(listItem.listId)
  await queryClient.cancelQueries({ queryKey })
  queryClient.setQueryData<EditorItems>(queryKey, (listItems) =>
    listItems === undefined
      ? listItems
      : { ...listItems, items: putGift(listItems.items, toEditorItem(listItem, product)) },
  )
}

export function startEmptyGiftCache(queryClient: QueryClient, listId: string): void {
  queryClient.setQueryData<EditorItems>(
    buildListItemsQueryKey(listId),
    (listItems) => listItems ?? { items: [] },
  )
}

export function refreshListItems(queryClient: QueryClient, listId: string): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: buildListItemsQueryKey(listId) })
}

function putGift(items: readonly EditorItem[], gift: EditorItem): EditorItem[] {
  if (!items.some(({ id }) => id === gift.id)) return [...items, gift]
  return items.map((item) =>
    item.id === gift.id ? { ...item, quantityDesired: gift.quantityDesired } : item,
  )
}

function toEditorItem(listItem: ListItemDetailParsed, product: GiftProduct): EditorItem {
  return {
    ...listItem,
    name: listItem.customName ?? product.name,
    item: product,
    addedBy: null,
  }
}
