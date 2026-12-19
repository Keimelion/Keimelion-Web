'use client'

import { useQueries, useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useSignedInUserId } from '@/features/auth/hooks/use-signed-in-user-id'
import { filterAddableLists } from '@/features/browse/browse'
import { useRemovingListItemIds } from '@/features/item-sheet/hooks/use-remove-list-item'
import { buildListItemsQueryOptions } from '@/features/list-editor/hooks/use-list-items'
import type { EditorItem, EditorItems } from '@/features/list-editor/list-editor'
import { MY_LISTS_QUERY_OPTIONS } from '@/features/lists/hooks/use-my-lists'
import { groupListIdsByItemId } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'

const NO_LISTS: readonly MyList[] = []

export interface MyListsLibrary {
  itemsByListId: ReadonlyMap<string, readonly EditorItem[]>
  listIdsByItemId: ReadonlyMap<string, readonly string[]>
}

interface LibraryQueriesOptions {
  canFetch: boolean
}

interface LibraryQueries {
  lists: readonly MyList[]
  itemsOfLists: readonly (EditorItems | undefined)[]
}

export function useLoadMyListsLibrary(): void {
  useLibraryQueries({ canFetch: true })
}

export function useMyListsLibrary(): MyListsLibrary {
  const { lists, itemsOfLists } = useLibraryQueries({ canFetch: false })
  const removingItemIds = useRemovingListItemIds()
  return useMemo(() => {
    const itemsByListId = new Map(
      lists.flatMap(({ id }, position) => {
        const items = itemsOfLists[position]?.items
        if (items === undefined) return []
        return [[id, items.filter((item) => !removingItemIds.has(item.id))] as const]
      }),
    )
    return { itemsByListId, listIdsByItemId: groupListIdsByItemId(itemsByListId) }
  }, [lists, itemsOfLists, removingItemIds])
}

function useLibraryQueries({ canFetch }: LibraryQueriesOptions): LibraryQueries {
  const userId = useSignedInUserId()
  const { data } = useQuery({ ...MY_LISTS_QUERY_OPTIONS, enabled: canFetch && userId !== null })
  const lists = useMemo(
    () => (userId === null || data === undefined ? NO_LISTS : filterAddableLists(data, userId)),
    [data, userId],
  )
  const itemsOfLists = useQueries({
    queries: lists.map(({ id }) => ({ ...buildListItemsQueryOptions(id), enabled: canFetch })),
    combine: readItems,
  })
  return { lists, itemsOfLists }
}

function readItems(
  queries: readonly UseQueryResult<EditorItems>[],
): readonly (EditorItems | undefined)[] {
  return queries.map(({ data }) => data)
}
