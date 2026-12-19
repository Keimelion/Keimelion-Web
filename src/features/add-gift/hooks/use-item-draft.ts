'use client'

import { useMutation } from '@tanstack/react-query'
import type { UseMutationResult } from '@tanstack/react-query'
import { previewItemFromUrl } from '@/data-access/items/items.api'
import type { ItemDraft } from '@/features/add-gift/add-gift'

export function useItemDraft(): UseMutationResult<ItemDraft, Error, string> {
  return useMutation({
    mutationFn: (sourceUrl: string) => previewItemFromUrl(sourceUrl),
    meta: { silent: true },
  })
}
