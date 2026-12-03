'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { previewItemFromUrl } from '@/data-access/lists/lists.api'
import type { ItemDraft } from '@/features/add-gift/add-gift'

export function useItemDraft(listId: string): UseMutationResult<ItemDraft, Error, string> {
  return useMutation({
    mutationFn: (sourceUrl: string) => previewItemFromUrl(listId, sourceUrl),
    meta: { silent: true },
  })
}
