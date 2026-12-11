'use client'

import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData, Mutation } from '@tanstack/react-query'
import type { UsersListViewedListsResponseParsed } from '@keimelion/sdk/schemas'
import { useMemo } from 'react'
import { removeViewedList } from '@/data-access/users/users.api'
import { VIEWED_LISTS_QUERY_KEY } from '@/features/lists/lists-query-keys'
import type { ViewedList } from '@/features/lists/viewed-lists'
import { isSessionEnded } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

const REMOVE_VIEWED_LIST_MUTATION_KEY = [...VIEWED_LISTS_QUERY_KEY, 'remove'] as const

type ViewedListsData = InfiniteData<UsersListViewedListsResponseParsed>

interface RemoveViewedList {
  remove: (list: ViewedList) => void
  removingSlugs: ReadonlySet<string>
}

export function useRemoveViewedList(): RemoveViewedList {
  const queryClient = useQueryClient()
  const removingSlugList = useMutationState({
    filters: { mutationKey: REMOVE_VIEWED_LIST_MUTATION_KEY, status: 'pending' },
    select: readSlug,
  })
  const removingSlugs = useMemo(() => new Set(removingSlugList), [removingSlugList])

  const mutation = useMutation({
    mutationKey: REMOVE_VIEWED_LIST_MUTATION_KEY,
    networkMode: 'always',
    meta: { silent: true },
    mutationFn: ({ slug }: ViewedList) => removeViewedList(slug),
    onSuccess: async (_result, { slug }) => {
      await queryClient.cancelQueries({ queryKey: VIEWED_LISTS_QUERY_KEY })
      queryClient.setQueryData<ViewedListsData>(VIEWED_LISTS_QUERY_KEY, (data) =>
        withoutList(data, slug),
      )
      void queryClient.invalidateQueries({ queryKey: VIEWED_LISTS_QUERY_KEY })
    },
    onError: (error, { title }) => {
      if (isSessionEnded(error)) return
      notifyError({
        title: translate('lists.friends.remove_failed', { list: title }),
        description: translate('lists.friends.remove_failed_hint'),
      })
    },
  })

  return { remove: mutation.mutate, removingSlugs }
}

function withoutList(
  data: ViewedListsData | undefined,
  removedSlug: string,
): ViewedListsData | undefined {
  if (data === undefined) return data
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.filter(({ slug }) => slug !== removedSlug),
    })),
  }
}

function readSlug(mutation: Mutation<unknown, unknown>): string {
  return (mutation.state.variables as ViewedList).slug
}
