'use client'

import { ChipGroup, ChipGroupLayouts } from '@/components/shared/chip-group'
import { Skeleton } from '@/components/ui/skeleton'
import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { listTopLevelCategories } from '@/features/browse/browse'
import { getGiftThumbStyle } from '@/lib/gift-thumb'
import { useTranslate } from '@/lib/i18n/use-translate'

const ALL_VALUE = ''
const SKELETON_CHIP_KEYS = ['first', 'second', 'third', 'fourth', 'fifth'] as const

interface CategoryFilterProps {
  categorySlug: string | null
  onCategorySlugChange: (categorySlug: string | null) => void
}

export function CategoryFilter({
  categorySlug,
  onCategorySlugChange,
}: CategoryFilterProps): React.JSX.Element | null {
  const t = useTranslate()
  const categoriesQuery = useCategories()
  if (categoriesQuery.isError) return null
  if (categoriesQuery.data === undefined) {
    return (
      <div role="status" className="flex min-w-0 gap-2.5 overflow-hidden">
        <span className="sr-only">{t('browse.filters.categories_loading')}</span>
        {SKELETON_CHIP_KEYS.map((chipKey) => (
          <Skeleton key={chipKey} className="h-[34px] w-24 shrink-0 rounded-pill" />
        ))}
      </div>
    )
  }
  const categories = listTopLevelCategories(categoriesQuery.data)
  return (
    <div className="-mr-3 min-w-0 max-lg:mask-r-from-[calc(100%-48px)] lg:mr-0 [&>div]:max-lg:pr-12">
      <ChipGroup
        selectionMode="single"
        layout={ChipGroupLayouts.SCROLL_BELOW_DESKTOP}
        label={t('browse.filters.category')}
        options={[
          {
            value: ALL_VALUE,
            label: t('browse.filters.all_categories'),
            count: null,
            icon: null,
            swatchClassName: null,
          },
          ...categories.map(({ slug, name }) => ({
            value: slug,
            label: name,
            count: null,
            icon: getGiftThumbStyle([slug]).icon,
            swatchClassName: null,
          })),
        ]}
        value={categorySlug ?? ALL_VALUE}
        onValueChange={(value) => {
          onCategorySlugChange(value === ALL_VALUE ? null : value)
        }}
      />
    </div>
  )
}
