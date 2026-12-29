'use client'

import { CompactFilterBar, FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { GiftFilterPills } from '@/features/public-list/components/gift-filter-pills'
import { GiftSorts } from '@/features/public-list/public-list-filters'
import type { Budget, GiftFilter, GiftSort } from '@/features/public-list/public-list-filters'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useShouldReduceMotion } from '@/lib/motion'
import { useIsScrolledPast } from '@/lib/use-is-scrolled-past'

const SORT_CHOICES: readonly GiftSort[] = Object.values(GiftSorts)

const SORT_LABEL_IDS: Readonly<Record<GiftSort, MessageId>> = {
  [GiftSorts.LIST_ORDER]: 'public_list.sort.list_order',
  [GiftSorts.PRICE_ASCENDING]: 'public_list.sort.price_ascending',
  [GiftSorts.PRICE_DESCENDING]: 'public_list.sort.price_descending',
}

interface GiftFilterBarProps {
  budget: Budget
  choices: readonly GiftFilter[]
  filter: string
  sort: GiftSort
  onFilterChange: (filter: GiftFilter) => void
  onSortChange: (sort: GiftSort) => void
}

export function GiftFilterBar({
  budget,
  choices,
  filter,
  sort,
  onFilterChange,
  onSortChange,
}: GiftFilterBarProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const { ref, isScrolledPast } = useIsScrolledPast<HTMLDivElement>()
  const filterFromCompactBar = (choice: GiftFilter): void => {
    onFilterChange(choice)
    ref.current?.scrollIntoView({
      block: 'start',
      behavior: shouldReduceMotion ? 'instant' : 'smooth',
    })
  }
  return (
    <>
      <div ref={ref} className="@container min-w-0 scroll-mt-3">
        <FilterBar className="mt-0 @min-[760px]:flex-row @min-[760px]:items-center @min-[760px]:gap-4 @min-[760px]:pr-2.5">
          <GiftFilterPills
            budget={budget}
            choices={choices}
            filter={filter}
            isCompact={false}
            onFilterChange={onFilterChange}
          />
          <FilterSelect
            label={t('public_list.sort.title')}
            value={sort}
            options={SORT_CHOICES.map((choice) => ({
              value: choice,
              label: t(SORT_LABEL_IDS[choice]),
            }))}
            onValueChange={onSortChange}
            className="@min-[760px]:ml-auto @min-[760px]:pl-0"
          />
        </FilterBar>
      </div>
      {isScrolledPast ? (
        <CompactFilterBar>
          <GiftFilterPills
            budget={budget}
            choices={choices}
            filter={filter}
            isCompact
            onFilterChange={filterFromCompactBar}
          />
        </CompactFilterBar>
      ) : null}
    </>
  )
}
