'use client'

import { useFirstVisitStore } from '@/features/lists/first-visit-store'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'

export function useIsFirstVisit(): boolean {
  const hasPickedOccasion = useFirstVisitStore(({ occasionSlug }) => occasionSlug !== null)
  const lists = useMyLists().data
  return lists !== undefined && (lists.length === 0 || hasPickedOccasion)
}
