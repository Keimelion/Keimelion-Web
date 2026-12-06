'use client'

import { ChipGroup } from '@/components/shared/chip-group'
import type { ChipOption } from '@/components/shared/chip-group'
import { Skeleton } from '@/components/ui/skeleton'
import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { listTopLevelCategories } from '@/features/browse/browse'
import { useTranslate } from '@/lib/i18n/use-translate'

const ALL_CATEGORIES_VALUE = ''

const SKELETON_CHIP_KEYS = ['first', 'second', 'third', 'fourth'] as const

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
      <div role="status" className="flex flex-wrap gap-2.5">
        <span className="sr-only">{t('browse.filters.categories_loading')}</span>
        {SKELETON_CHIP_KEYS.map((chipKey) => (
          <Skeleton key={chipKey} className="h-[34px] w-20 rounded-pill" />
        ))}
      </div>
    )
  }
  const options: ChipOption[] = [
    {
      value: ALL_CATEGORIES_VALUE,
      label: t('browse.filters.all_categories'),
      count: null,
      icon: null,
      swatchClassName: null,
    },
    ...listTopLevelCategories(categoriesQuery.data).map(({ slug, name }) => ({
      value: slug,
      label: name,
      count: null,
      icon: null,
      swatchClassName: null,
    })),
  ]
  return (
    <div className="flex flex-col gap-2 lg:border-t lg:border-rule lg:pt-4">
      <h3 className="hidden font-mono text-label tracking-normal text-muted-foreground uppercase lg:block">
        {t('browse.filters.category')}
      </h3>
      <ChipGroup
        selectionMode="single"
        label={t('browse.filters.category')}
        options={options}
        value={categorySlug ?? ALL_CATEGORIES_VALUE}
        onValueChange={(value) => {
          onCategorySlugChange(value === ALL_CATEGORIES_VALUE ? null : value)
        }}
      />
    </div>
  )
}
