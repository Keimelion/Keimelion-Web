'use client'

import { useQuery } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { fetchListItems } from '@/data-access/lists/lists.api'
import type { EditorItems } from '@/features/list-editor/list-editor'
import { buildListItemsQueryKey } from '@/features/lists/lists-query-keys'

export function useListItems(listId: string): UseQueryResult<EditorItems> {
  return useQuery({
    queryKey: buildListItemsQueryKey(listId),
    queryFn: () => fetchListItems(listId),
  })
}
