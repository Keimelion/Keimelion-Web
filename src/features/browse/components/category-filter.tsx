'use client'

import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { listTopLevelCategories } from '@/features/browse/browse'
import { useTranslate } from '@/lib/i18n/use-translate'
import { FilterSection } from './filter-section'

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
  return (
    <FilterSection
      title={t('browse.filters.category')}
      allLabel={t('browse.filters.all_categories')}
      loadingLabel={t('browse.filters.categories_loading')}
      choices={
        categoriesQuery.data === undefined ? null : listTopLevelCategories(categoriesQuery.data)
      }
      selectedSlug={categorySlug}
      onSelectedSlugChange={onCategorySlugChange}
    />
  )
}
