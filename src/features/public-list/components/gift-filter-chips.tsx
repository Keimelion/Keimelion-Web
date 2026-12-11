'use client'

import { ChipGroup } from '@/components/shared/chip-group'
import type { ChipOption } from '@/components/shared/chip-group'
import {
  countCategories,
  filterGifts,
  GiftFilters,
} from '@/features/public-list/public-list-filters'
import type { Budget } from '@/features/public-list/public-list-filters'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'

const COUNTED_FILTERS: ReadonlySet<string> = new Set(Object.values(GiftFilters))

interface GiftFilterChipsProps {
  items: readonly PublicListItem[]
  hasAvailableFilter: boolean
  budget: Budget
  value: string
  onValueChange: (filter: string) => void
}

export function GiftFilterChips({
  items,
  hasAvailableFilter,
  budget,
  value,
  onValueChange,
}: GiftFilterChipsProps): React.JSX.Element {
  const t = useTranslate()
  const options = useGiftFilterOptions(items, budget).filter(
    (option) => hasAvailableFilter || option.value !== GiftFilters.AVAILABLE,
  )
  return (
    <ChipGroup
      selectionMode="single"
      label={t('public_list.filters.label')}
      options={options}
      value={value}
      onValueChange={onValueChange}
    />
  )
}

function useGiftFilterOptions(items: readonly PublicListItem[], budget: Budget): ChipOption[] {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const countMatches = (filter: string): number => filterGifts(items, filter, budget).length
  return [
    { value: GiftFilters.ALL, label: t('public_list.filters.all') },
    { value: GiftFilters.AVAILABLE, label: t('public_list.filters.available') },
    {
      value: GiftFilters.UNDER_BUDGET,
      label: t('public_list.filters.under_budget', {
        price: formatPrice(budget.limit, budget.currency),
      }),
    },
    ...countCategories(items).map(({ filter, name }) => ({ value: filter, label: name })),
  ].map((option) => ({
    ...option,
    count: COUNTED_FILTERS.has(option.value) ? countMatches(option.value) : null,
    icon: null,
    swatchClassName: null,
  }))
}
