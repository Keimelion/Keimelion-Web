'use client'

import type { GiftFilterOption } from '@/features/public-list/components/gift-filter-pills'
import type { PublicListItem } from '@/features/public-list/public-list'
import {
  ALL_GIFTS_COLOR_CLASS_NAME,
  countCategories,
  GiftFilters,
} from '@/features/public-list/public-list-filters'
import { useTranslate } from '@/lib/i18n/use-translate'

const MIN_CATEGORIES = 2

const CATEGORY_COLOR_CLASS_NAMES = [
  'bg-paper-mint',
  'bg-paper-lilac',
  'bg-paper-mustard',
  'bg-paper-sky',
  'bg-paper-rose',
] as const

export function useCategoryOptions(items: readonly PublicListItem[]): GiftFilterOption[] {
  const t = useTranslate()
  const categories = countCategories(items)
  if (categories.length < MIN_CATEGORIES) return []
  return [
    {
      filter: GiftFilters.ALL,
      label: t('inspiration.list.filter_all'),
      colorClassName: ALL_GIFTS_COLOR_CLASS_NAME,
    },
    ...categories.map(({ filter, name, count }, position) => ({
      filter,
      label: t('inspiration.list.filter_category', { name, count }),
      colorClassName:
        CATEGORY_COLOR_CLASS_NAMES[position % CATEGORY_COLOR_CLASS_NAMES.length] ??
        ALL_GIFTS_COLOR_CLASS_NAME,
    })),
  ]
}
