'use client'

import type { GiftFilterOption } from '@/features/public-list/components/gift-filter-pills'
import {
  ALL_GIFTS_COLOR_CLASS_NAME,
  getFilterChoices,
  GiftFilters,
} from '@/features/public-list/public-list-filters'
import type { Budget, GiftFilter } from '@/features/public-list/public-list-filters'
import type { PublicListItem } from '@/features/public-list/public-list'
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
    colorClassName: ALL_GIFTS_COLOR_CLASS_NAME,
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

export function useBudgetOptions(
  items: readonly PublicListItem[],
  budget: Budget,
): GiftFilterOption[] {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = formatPrice(budget.limit, budget.currency)
  return getFilterChoices(items, budget).map((filter) => ({
    filter,
    label: t(FILTER_STYLES[filter].labelId, { price }),
    colorClassName: FILTER_STYLES[filter].colorClassName,
  }))
}
