'use client'

import { parseAddItemIdParam } from '@/features/browse/browse.input-schemas'
import { useConsumedSearchParam } from '@/lib/use-consumed-search-param'
import { ADD_ITEM_PARAM } from '@/lib/app-paths'

export function useAddItemIdParam(): string | null {
  return parseAddItemIdParam(useConsumedSearchParam(ADD_ITEM_PARAM))
}
