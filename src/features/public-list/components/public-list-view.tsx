'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { GiftFilterChips } from '@/features/public-list/components/gift-filter-chips'
import { GiftGrid } from '@/features/public-list/components/gift-grid'
import { PublicListHeader } from '@/features/public-list/components/public-list-header'
import { useDeviceReservations } from '@/features/public-list/hooks/use-device-reservations'
import { useGiftFilter } from '@/features/public-list/hooks/use-gift-filter'
import type { GiftCardMode } from '@/features/public-list/gift-card-view'
import { countReservedItems } from '@/features/public-list/public-list'
import type { PublicList } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifyInfo } from '@/lib/notify'
import { translate } from '@/lib/i18n/translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface PublicListViewProps {
  list: PublicList
  occasion: OccasionTypeSummaryParsed | null
}

export function PublicListView({ list, occasion }: PublicListViewProps): React.JSX.Element {
  const giftFilter = useGiftFilter(list.items)
  const deviceReservations = useDeviceReservations()
  const filterChips =
    list.items.length === 0 ? null : (
      <GiftFilterChips
        items={list.items}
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
        paper={getOccasionPaper(occasion?.slug ?? null)}
        visibleItems={giftFilter.visibleItems}
        mode={{ kind: 'live', deviceReservations, onReserve: announceReservingSoon }}
        onShowAll={giftFilter.showAll}
      />
    </div>
  )
}

function announceReservingSoon(): void {
  notifyInfo({ title: translate('public_list.reserve.coming_soon') })
}

interface PublicGiftsProps {
  list: PublicList
  paper: OccasionPaper
  visibleItems: PublicList['items']
  mode: GiftCardMode
  onShowAll: () => void
}

function PublicGifts({
  list,
  paper,
  visibleItems,
  mode,
  onShowAll,
}: PublicGiftsProps): React.JSX.Element {
  const t = useTranslate()
  if (list.items.length === 0) {
    return (
      <EmptyState
        paper={paper}
        title={t('public_list.empty.title')}
        description={t('public_list.empty.description')}
        action={null}
      />
    )
  }
  if (visibleItems.length === 0) {
    return (
      <EmptyState
        paper={paper}
        title={t('public_list.filters.empty_title')}
        description={t('public_list.filters.empty_description')}
        action={<Button onClick={onShowAll}>{t('public_list.filters.show_all')}</Button>}
      />
    )
  }
  return <GiftGrid items={visibleItems} paper={paper} mode={mode} />
}
