'use client'

import { useMemo } from 'react'
import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { CancelGiftSheet } from '@/features/public-list/components/cancel-gift-sheet'
import { GiftFilterBar } from '@/features/public-list/components/gift-filter-bar'
import { PublicGifts } from '@/features/public-list/components/public-gifts'
import { PublicListAside } from '@/features/public-list/components/public-list-aside'
import { PublicListHero } from '@/features/public-list/components/public-list-hero'
import { useBudgetOptions } from '@/features/public-list/hooks/use-budget-options'
import { useMyGiftReservations } from '@/features/public-list/hooks/use-my-gift-reservations'
import { useGiftCancellation } from '@/features/public-list/hooks/use-gift-cancellation'
import { useGiftFilter } from '@/features/public-list/hooks/use-gift-filter'
import { useGiftSort } from '@/features/public-list/hooks/use-gift-sort'
import { useReservedOnArrival } from '@/features/public-list/hooks/use-reserved-on-arrival'
import { useReservingGift } from '@/features/public-list/hooks/use-reserving-gift'
import { GiftFilters } from '@/features/public-list/public-list-filters'
import { ReserveSheet } from '@/features/reserve/components/reserve-sheet'
import type { PublicList } from '@/features/public-list/public-list'
import { getReservedProgress } from '@/features/public-list/reserved-progress'
import { useTranslate } from '@/lib/i18n/use-translate'
import { CONTENT_CHANGE_TRANSITION, useAnimatedHeight } from '@/lib/motion'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { useIsScrolledPast } from '@/lib/use-is-scrolled-past'
import { cn } from '@/lib/utils'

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
  const giftSort = useGiftSort({
    items: giftFilter.visibleItems,
    budget: giftFilter.budget,
    lastIds: useReservedOnArrival(list.items),
  })
  const { containerRef, animateChange } = useAnimatedHeight(CONTENT_CHANGE_TRANSITION)
  const selectFilter = (filter: string): void => {
    animateChange(() => {
      giftFilter.selectFilter(filter)
    })
  }
  const filterOptions = useBudgetOptions(list.items, giftFilter.budget)
  const myReservations = useMyGiftReservations(list.slug, isSignedIn)
  const reservedByMeIds = useMemo(() => new Set(myReservations.keys()), [myReservations])
  const cancellation = useGiftCancellation(list.items)
  const cancelledReservation =
    cancellation.listItem === null ? null : (myReservations.get(cancellation.listItem.id) ?? null)
  const reserving = useReservingGift(list.items)
  const heroTitle = useIsScrolledPast<HTMLHeadingElement>()
  const paper = getOccasionPaper(occasion?.slug ?? null)
  const hasFilterBar = filterOptions.length > 0
  return (
    <div className="flex min-w-0 flex-col">
      <PublicListHero list={list} occasion={occasion} titleRef={heroTitle.ref} />
      <div className="relative grid min-w-0 gap-4 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-start lg:gap-[22px] min-[82rem]:grid-cols-[348px_minmax(0,1fr)] min-[82rem]:gap-7 xl:px-12">
        <PublicListAside
          list={list}
          occasion={occasion}
          isHeroPassed={heroTitle.isScrolledPast}
          progress={getReservedProgress({
            items: list.items,
            reservedByMeIds,
            releasedId: cancellation.releasedId,
          })}
        />
        <div
          className={cn('flex min-w-0 flex-col gap-3 lg:gap-[18px]', !hasFilterBar && 'lg:pt-14')}
        >
          {hasFilterBar ? (
            <GiftFilterBar
              label={t('public_list.filters.label')}
              options={filterOptions}
              filter={giftFilter.filter}
              sort={giftSort.sort}
              onFilterChange={selectFilter}
              onSortChange={(sort) => {
                animateChange(() => {
                  giftSort.selectSort(sort)
                })
              }}
            />
          ) : null}
          <div ref={containerRef} className="min-w-0">
            <PublicGifts
              list={list}
              paper={paper}
              visibleItems={giftSort.sortedItems}
              mode={{
                reservedByMeIds,
                justReservedIds: reserving.justReservedIds,
                onReserve: reserving.open,
                unwrappingId: cancellation.unwrappingId,
                releasedId: cancellation.releasedId,
                onUnwrapped: cancellation.markUnwrapped,
                onCancel: cancellation.open,
              }}
              onShowAll={() => {
                animateChange(giftFilter.showAll)
              }}
            />
          </div>
        </div>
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
            if (hasFilterBar) selectFilter(GiftFilters.AVAILABLE)
          }}
        />
      )}
    </div>
  )
}
