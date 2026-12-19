import type { QueryClient } from '@tanstack/react-query'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { keepFirstOfEachList } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'

const MY_LISTS_FILTERS = { queryKey: MY_LISTS_QUERY_KEY, exact: true } as const

export function addListToCache(
  queryClient: QueryClient,
  list: ListDetailParsed,
  itemCount: number,
): Promise<void> {
  return updateMyListsCache(queryClient, (lists) =>
    keepFirstOfEachList([{ ...list, itemCount }, ...lists]),
  )
}

export function replaceListInCache(
  queryClient: QueryClient,
  list: ListDetailParsed,
): Promise<void> {
  return updateMyListsCache(queryClient, (lists) =>
    lists.map((cachedList) =>
      cachedList.id === list.id ? { ...list, itemCount: cachedList.itemCount } : cachedList,
    ),
  )
}

export function removeListFromCache(queryClient: QueryClient, listId: string): Promise<void> {
  return updateMyListsCache(queryClient, (lists) => lists.filter(({ id }) => id !== listId))
}

export function readCachedItemCount(queryClient: QueryClient, listId: string): number | null {
  const lists = queryClient.getQueryData<MyList[]>(MY_LISTS_QUERY_KEY)
  return lists?.find(({ id }) => id === listId)?.itemCount ?? null
}

async function updateMyListsCache(
  queryClient: QueryClient,
  update: (lists: readonly MyList[]) => MyList[],
): Promise<void> {
  const isRefreshing = queryClient.isFetching(MY_LISTS_FILTERS) > 0
  await queryClient.cancelQueries(MY_LISTS_FILTERS)
  queryClient.setQueryData<MyList[]>(MY_LISTS_QUERY_KEY, (lists) =>
    lists === undefined ? lists : update(lists),
  )
  if (isRefreshing) void queryClient.invalidateQueries(MY_LISTS_FILTERS)
}
