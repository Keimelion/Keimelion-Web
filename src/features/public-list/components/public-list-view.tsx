'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { GiftFilterChips } from '@/features/public-list/components/gift-filter-chips'
import { PublicGifts } from '@/features/public-list/components/public-gifts'
import { PublicListHeader } from '@/features/public-list/components/public-list-header'
import { useReservedByMeIds } from '@/features/public-list/hooks/use-reserved-by-me-ids'
import { useGiftFilter } from '@/features/public-list/hooks/use-gift-filter'
import { useReservingGift } from '@/features/public-list/hooks/use-reserving-gift'
import { GiftFilters } from '@/features/public-list/public-list-filters'
import { ReserveSheet } from '@/features/reserve/components/reserve-sheet'
import { countReservedItems, translateListKicker } from '@/features/public-list/public-list'
import type { PublicList } from '@/features/public-list/public-list'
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
  const reservedByMeIds = useReservedByMeIds(list.slug, isSignedIn)
  const reserving = useReservingGift(list.items)
  const paper = getOccasionPaper(occasion?.slug ?? null)
  const filterChips =
    list.items.length === 0 ? null : (
      <GiftFilterChips
        items={list.items}
        hasAvailableFilter
        budget={giftFilter.budget}
        value={giftFilter.filter}
        onValueChange={giftFilter.selectFilter}
      />
    )
  return (
    <div className="grid min-w-0 gap-3 pt-1 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-9 lg:pt-2">
      <PublicListHeader
        list={list}
        occasion={occasion}
        kicker={translateListKicker({ isInspiration: false, occasion }, t)}
        progress={{ reserved: countReservedItems(list.items), total: list.items.length }}
        titleLevel="h1"
        filters={
          filterChips === null ? null : <div className="mt-1.5 hidden lg:block">{filterChips}</div>
        }
        className="lg:sticky lg:top-6"
      />
      {filterChips === null ? null : <div className="lg:hidden">{filterChips}</div>}
      <PublicGifts
        list={list}
        paper={paper}
        visibleItems={giftFilter.visibleItems}
        mode={{
          kind: 'live',
          reservedByMeIds,
          justReservedIds: reserving.justReservedIds,
          onReserve: reserving.open,
        }}
        onShowAll={giftFilter.showAll}
      />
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
          onShowAvailable={() => {
            reserving.setIsOpen(false)
            giftFilter.selectFilter(GiftFilters.AVAILABLE)
          }}
        />
      )}
    </div>
  )
}
