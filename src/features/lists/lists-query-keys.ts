export const LISTS_QUERY_KEY = ['lists'] as const

export const MY_LISTS_QUERY_KEY = [...LISTS_QUERY_KEY, 'mine'] as const

export const VIEWED_LISTS_QUERY_KEY = [...LISTS_QUERY_KEY, 'viewed'] as const

const LIST_ITEMS_QUERY_KEY = [...LISTS_QUERY_KEY, 'items'] as const

const LIST_DETAIL_QUERY_KEY = [...LISTS_QUERY_KEY, 'detail'] as const

export function buildListDetailQueryKey(listId: string): readonly string[] {
  return [...LIST_DETAIL_QUERY_KEY, listId]
}

export function buildListItemsQueryKey(listId: string): readonly string[] {
  return [...LIST_ITEMS_QUERY_KEY, listId]
}
