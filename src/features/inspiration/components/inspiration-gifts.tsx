'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { SlidingGrid } from '@/components/shared/sliding-grid'
import { InspirationGiftCard } from '@/features/inspiration/components/inspiration-gift-card'
import type { InspirationGiftMode } from '@/features/inspiration/components/inspiration-gift-card'
import { useCategoryOptions } from '@/features/inspiration/hooks/use-category-options'
import { GiftFilterBar } from '@/features/public-list/components/gift-filter-bar'
import { useGiftFilter } from '@/features/public-list/hooks/use-gift-filter'
import { useGiftSort } from '@/features/public-list/hooks/use-gift-sort'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { REARRANGE_TRANSITION, useAnimatedHeight } from '@/lib/motion'

const NO_LAST_IDS: ReadonlySet<string> = new Set()

interface InspirationGiftsProps {
  items: readonly PublicListItem[]
  mode: InspirationGiftMode
}

export function InspirationGifts({ items, mode }: InspirationGiftsProps): React.JSX.Element {
  const t = useTranslate()
  const { filter, budget, visibleItems, selectFilter } = useGiftFilter(items)
  const { sort, sortedItems, selectSort } = useGiftSort({
    items: visibleItems,
    budget,
    lastIds: NO_LAST_IDS,
  })
  const { containerRef, animateChange } = useAnimatedHeight(REARRANGE_TRANSITION)
  const categoryOptions = useCategoryOptions(items)
  if (items.length === 0) {
    return (
      <EmptyState
        title={t('public_list.empty.title')}
        description={t('public_list.empty.description')}
        action={null}
      />
    )
  }
  return (
    <>
      {categoryOptions.length === 0 ? null : (
        <GiftFilterBar
          label={t('inspiration.list.filters_label')}
          options={categoryOptions}
          filter={filter}
          sort={sort}
          onFilterChange={(choice) => {
            animateChange(() => {
              selectFilter(choice)
            })
          }}
          onSortChange={(choice) => {
            animateChange(() => {
              selectSort(choice)
            })
          }}
          className="mt-0 shadow-none lg:mt-0"
          sortClassName="max-[760px]:hidden"
        />
      )}
      <h2 className="sr-only">{t('inspiration.list.gifts_title', { count: items.length })}</h2>
      <div ref={containerRef} className="min-w-0">
        <SlidingGrid
          label={t('public_list.items.label')}
          items={sortedItems}
          renderItem={(listItem) => <InspirationGiftCard listItem={listItem} mode={mode} />}
          className="grid-cols-2 gap-2.5 lg:gap-5 min-[82rem]:grid-cols-3"
        />
      </div>
    </>
  )
}
