'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryOptions, UseQueryResult } from '@tanstack/react-query'
import { fetchListItems } from '@/data-access/lists/lists.api'
import type { EditorItems } from '@/features/list-editor/list-editor'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'

export function useListItems(listId: string): UseQueryResult<EditorItems> {
  return useQuery(buildListItemsQueryOptions(listId))
}

export function buildListItemsQueryOptions(listId: string): UseQueryOptions<EditorItems> {
  return {
    queryKey: buildListItemsQueryKey(listId),
    queryFn: () => fetchListItems(listId),
  }
}
