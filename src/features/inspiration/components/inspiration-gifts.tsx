'use client'

import { useState } from 'react'
import { ChipGroup, ChipGroupLayouts } from '@/components/shared/chip-group'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { InspirationGiftCard } from '@/features/inspiration/components/inspiration-gift-card'
import type { InspirationGiftMode } from '@/features/inspiration/components/inspiration-gift-card'
import { useGiftFilter } from '@/features/public-list/hooks/use-gift-filter'
import type { PublicListItem } from '@/features/public-list/public-list'
import { countCategories, GiftFilters } from '@/features/public-list/public-list-filters'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const INITIAL_GIFT_COUNT = 8
const MIN_CATEGORY_FILTERS = 2

interface InspirationGiftsProps {
  items: readonly PublicListItem[]
  paper: OccasionPaper
  mode: InspirationGiftMode
}

export function InspirationGifts({ items, paper, mode }: InspirationGiftsProps): React.JSX.Element {
  const t = useTranslate()
  const { filter, visibleItems, selectFilter } = useGiftFilter(items)
  const [isExpanded, setIsExpanded] = useState(false)
  const isCollapsed =
    !isExpanded && mode.selectedIds === null && visibleItems.length > INITIAL_GIFT_COUNT
  if (items.length === 0) {
    return (
      <EmptyState
        paper={paper}
        title={t('public_list.empty.title')}
        description={t('public_list.empty.description')}
        action={null}
      />
    )
  }
  return (
    <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
      <div className="contents lg:flex lg:items-center lg:justify-between lg:gap-6">
        <h2 className="shrink-0 text-[22px] leading-7 lg:text-[32px] lg:leading-9">
          {t('inspiration.list.gifts_title', { count: items.length })}
        </h2>
        <CategoryChips items={items} value={filter} onValueChange={selectFilter} />
      </div>
      <ul
        aria-label={t('public_list.items.label')}
        className={cn(
          'grid min-w-0 grid-cols-2 items-start gap-2.5 md:grid-cols-3 lg:grid-cols-4 lg:gap-[18px]',
          isCollapsed && '[&>li:nth-child(n+9)]:hidden',
        )}
      >
        {visibleItems.map((listItem) => (
          <InspirationGiftCard key={listItem.id} listItem={listItem} mode={mode} />
        ))}
      </ul>
      {isCollapsed ? (
        <Button
          variant="ghost"
          className="self-center"
          onClick={() => {
            setIsExpanded(true)
          }}
        >
          {t('inspiration.list.show_others', { count: visibleItems.length - INITIAL_GIFT_COUNT })}
        </Button>
      ) : null}
    </div>
  )
}

interface CategoryChipsProps {
  items: readonly PublicListItem[]
  value: string
  onValueChange: (filter: string) => void
}

function CategoryChips({
  items,
  value,
  onValueChange,
}: CategoryChipsProps): React.JSX.Element | null {
  const t = useTranslate()
  const categories = countCategories(items)
  if (categories.length < MIN_CATEGORY_FILTERS) return null
  return (
    <div className="sticky top-0 z-20 -mx-4 bg-surface px-4 py-2 lg:static lg:m-0 lg:bg-transparent lg:p-0">
      <ChipGroup
        selectionMode="single"
        layout={ChipGroupLayouts.SCROLL_BELOW_DESKTOP}
        label={t('inspiration.list.filters_label')}
        options={[
          { filter: GiftFilters.ALL, name: t('inspiration.list.filter_all'), count: items.length },
          ...categories,
        ].map(({ filter, name, count }) => ({
          value: filter,
          label: name,
          count,
          icon: null,
          swatchClassName: null,
        }))}
        value={value}
        onValueChange={onValueChange}
      />
    </div>
  )
}
