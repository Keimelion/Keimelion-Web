'use client'

import { FilterPill, FilterPillRow } from '@/components/shared/filter-bar'
import { GiftFilters } from '@/features/public-list/public-list-filters'
import type { Budget, GiftFilter } from '@/features/public-list/public-list-filters'
import type { MessageId } from '@/lib/i18n/messages'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

interface FilterStyle {
  labelId: MessageId
  colorClassName: string
}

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

interface GiftFilterPillsProps {
  budget: Budget
  choices: readonly GiftFilter[]
  filter: string
  isCompact: boolean
  onFilterChange: (filter: GiftFilter) => void
}

export function GiftFilterPills({
  budget,
  choices,
  filter,
  isCompact,
  onFilterChange,
}: GiftFilterPillsProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = formatPrice(budget.limit, budget.currency)
  return (
    <FilterPillRow label={t('public_list.filters.label')} selectionKey={filter}>
      {choices.map((choice) => (
        <FilterPill
          key={choice}
          isSelected={choice === filter}
          colorClassName={FILTER_STYLES[choice].colorClassName}
          className={isCompact ? 'h-11 px-3.5' : undefined}
          onClick={() => {
            onFilterChange(choice)
          }}
        >
          {t(FILTER_STYLES[choice].labelId, { price })}
        </FilterPill>
      ))}
    </FilterPillRow>
  )
}
