'use client'

import {
  FriendsListsSection,
  ReservationsSection,
} from '@/features/lists/components/lists-overview-sections'
import { useIsFirstVisit } from '@/features/lists/hooks/use-is-first-visit'
import { useViewedLists } from '@/features/lists/hooks/use-viewed-lists'
import { useMyReservations } from '@/features/my-reservations/hooks/use-my-reservations'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsHydrated } from '@/lib/use-is-hydrated'

export function ListsAround(): React.JSX.Element {
  const t = useTranslate()
  const isHydrated = useIsHydrated()
  const isFirstVisit = useIsFirstVisit()
  const hasNothingAround = useHasNothingAround()
  if (isHydrated && isFirstVisit && hasNothingAround) {
    return (
      <p className="text-center text-[15px] leading-[22px] text-muted-foreground min-[761px]:-mt-6">
        {t('lists.first_visit.later')}
      </p>
    )
  }
  return (
    <>
      <FriendsListsSection />
      <ReservationsSection />
    </>
  )
}

function useHasNothingAround(): boolean {
  const viewedListsQuery = useViewedLists()
  const reservationsQuery = useMyReservations()
  return (
    hasOnlyEmptyPages(viewedListsQuery.data?.pages) &&
    !viewedListsQuery.hasNextPage &&
    hasOnlyEmptyPages(reservationsQuery.data?.pages) &&
    !reservationsQuery.hasNextPage
  )
}

function hasOnlyEmptyPages(pages: readonly { items: readonly unknown[] }[] | undefined): boolean {
  return pages?.every(({ items }) => items.length === 0) ?? false
}
