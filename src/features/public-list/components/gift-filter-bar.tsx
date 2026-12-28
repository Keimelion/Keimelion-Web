'use client'

import { FilterBar, FilterPill, FilterPillRow, FilterSelect } from '@/components/shared/filter-bar'
import { GiftFilters, GiftSorts } from '@/features/public-list/public-list-filters'
import type { Budget, GiftFilter, GiftSort } from '@/features/public-list/public-list-filters'
import type { MessageId } from '@/lib/i18n/messages'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

interface FilterStyle {
  labelId: MessageId
  colorClassName: string
}

const FILTER_CHOICES: readonly GiftFilter[] = Object.values(GiftFilters)

const FILTER_STYLES: Readonly<Record<GiftFilter, FilterStyle>> = {
  [GiftFilters.ALL]: {
    labelId: 'public_list.filters.all',
    colorClassName: 'bg-surface dark:bg-sunken',
  },
  [GiftFilters.AVAILABLE]: {
    labelId: 'public_list.filters.available',
    colorClassName: 'bg-paper-mint',
  },
  [GiftFilters.UNDER_BUDGET]: {
    labelId: 'public_list.filters.under_budget',
    colorClassName: 'bg-paper-lilac',
  },
  [GiftFilters.FROM_BUDGET]: {
    labelId: 'public_list.filters.from_budget',
    colorClassName: 'bg-paper-mustard',
  },
}

const SORT_CHOICES: readonly GiftSort[] = Object.values(GiftSorts)

const SORT_LABEL_IDS: Readonly<Record<GiftSort, MessageId>> = {
  [GiftSorts.LIST_ORDER]: 'public_list.sort.list_order',
  [GiftSorts.PRICE_ASCENDING]: 'public_list.sort.price_ascending',
  [GiftSorts.PRICE_DESCENDING]: 'public_list.sort.price_descending',
}

interface GiftFilterBarProps {
  budget: Budget
  filter: string
  sort: GiftSort
  onFilterChange: (filter: GiftFilter) => void
  onSortChange: (sort: GiftSort) => void
}

export function GiftFilterBar({
  budget,
  filter,
  sort,
  onFilterChange,
  onSortChange,
}: GiftFilterBarProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = formatPrice(budget.limit, budget.currency)
  return (
    <div className="@container min-w-0">
      <FilterBar className="mt-0 @min-[760px]:flex-row @min-[760px]:items-center @min-[760px]:gap-4 @min-[760px]:pr-2.5">
        <FilterPillRow label={t('public_list.filters.label')} selectionKey={filter}>
          {FILTER_CHOICES.map((choice) => (
            <FilterPill
              key={choice}
              isSelected={choice === filter}
              colorClassName={FILTER_STYLES[choice].colorClassName}
              onClick={() => {
                onFilterChange(choice)
              }}
            >
              {t(FILTER_STYLES[choice].labelId, { price })}
            </FilterPill>
          ))}
        </FilterPillRow>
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
  )
}
