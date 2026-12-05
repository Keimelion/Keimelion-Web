'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import type { ListDetailParsed, ListsCreateRequestInput } from '@keimelion/sdk/schemas'
import { createList, fetchLists } from '@/data-access/lists/lists.api'
import { askAboutMoment } from '@/features/feedback/feedback-moments'
import { buildListDetailQueryKey, MY_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import { FeedbackMoments } from '@/lib/feedback'

export function useCreateList(): UseMutationResult<
  ListDetailParsed,
  Error,
  ListsCreateRequestInput
> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ListsCreateRequestInput) => createList(input),
    meta: { silent: true },
    onSuccess: (list) => {
      queryClient.setQueryData(buildListDetailQueryKey(list.id), list)
      void queryClient.invalidateQueries({ queryKey: MY_LISTS_QUERY_KEY })
      void askIfFirstList()
    },
  })
}

const ONLY_ONE_LIST = 1

async function askIfFirstList(): Promise<void> {
  try {
    const { pagination } = await fetchLists({ page: 1, limit: ONLY_ONE_LIST })
    if (pagination.total === ONLY_ONE_LIST) askAboutMoment(FeedbackMoments.FIRST_LIST)
  } catch {
    return
  }
}
