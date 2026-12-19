'use client'

import { useMemo } from 'react'
import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { CancelGiftSheet } from '@/features/public-list/components/cancel-gift-sheet'
import { GiftFilterChips } from '@/features/public-list/components/gift-filter-chips'
import { PublicGifts } from '@/features/public-list/components/public-gifts'
import { PublicListHeader } from '@/features/public-list/components/public-list-header'
import { useMyGiftReservations } from '@/features/public-list/hooks/use-my-gift-reservations'
import { useGiftCancellation } from '@/features/public-list/hooks/use-gift-cancellation'
import { useGiftFilter } from '@/features/public-list/hooks/use-gift-filter'
import { useReservingGift } from '@/features/public-list/hooks/use-reserving-gift'
import { GiftFilters } from '@/features/public-list/public-list-filters'
import { ReserveSheet } from '@/features/reserve/components/reserve-sheet'
import { translateListKicker } from '@/features/public-list/public-list'
import type { PublicList } from '@/features/public-list/public-list'
import { getReservedProgress } from '@/features/public-list/reserved-progress'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

interface PublicListViewProps {
  list: PublicList
  occasion: OccasionTypeSummaryParsed | null
  isSignedIn: boolean
}

export function PublicListView({
  list,
  occasion,
  isSignedIn,
}: PublicListViewProps): React.JSX.Element {
  const t = useTranslate()
  const giftFilter = useGiftFilter(list.items)
  const myReservations = useMyGiftReservations(list.slug, isSignedIn)
  const reservedByMeIds = useMemo(() => new Set(myReservations.keys()), [myReservations])
  const cancellation = useGiftCancellation(list.items)
  const cancelledReservation =
    cancellation.listItem === null ? null : (myReservations.get(cancellation.listItem.id) ?? null)
  const reserving = useReservingGift(list.items)
  const paper = getOccasionPaper(occasion?.slug ?? null)
  return (
    <div className="grid min-w-0 gap-3 pt-1 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:pt-8 xl:grid-cols-[400px_minmax(0,1fr)] xl:px-12">
      <PublicListHeader
        list={list}
        occasion={occasion}
        kicker={translateListKicker({ isInspiration: false, occasion }, t)}
        progress={getReservedProgress({
          items: list.items,
          reservedByMeIds,
          releasedId: cancellation.releasedId,
        })}
        className="lg:sticky lg:top-6"
      />
      <div className="flex min-w-0 flex-col gap-3 lg:gap-[18px]">
        {list.items.length === 0 ? null : (
          <GiftFilterChips
            items={list.items}
            hasAvailableFilter
            budget={giftFilter.budget}
            value={giftFilter.filter}
            onValueChange={giftFilter.selectFilter}
          />
        )}
        <PublicGifts
          list={list}
          paper={paper}
          visibleItems={giftFilter.visibleItems}
          mode={{
            kind: 'live',
            reservedByMeIds,
            justReservedIds: reserving.justReservedIds,
            onReserve: reserving.open,
            unwrappingId: cancellation.unwrappingId,
            releasedId: cancellation.releasedId,
            onUnwrapped: cancellation.markUnwrapped,
            onCancel: cancellation.open,
          }}
          onShowAll={giftFilter.showAll}
        />
      </div>
      {cancellation.listItem === null || cancelledReservation === null ? null : (
        <CancelGiftSheet
          listItem={cancellation.listItem}
          reservation={cancelledReservation}
          listSlug={list.slug}
          onClose={cancellation.close}
          onCancelled={cancellation.markCancelled}
        />
      )}
      {reserving.listItem === null ? null : (
        <ReserveSheet
          key={reserving.sheetKey}
          list={list}
          listItem={reserving.listItem}
          paper={paper}
          isSignedIn={isSignedIn}
          open={reserving.isOpen}
          onOpenChange={reserving.setIsOpen}
          onReserved={reserving.markReserved}
          onCancelled={cancellation.markCancelled}
          onShowAvailable={() => {
            reserving.setIsOpen(false)
            giftFilter.selectFilter(GiftFilters.AVAILABLE)
          }}
        />
      )}
    </div>
  )
}
