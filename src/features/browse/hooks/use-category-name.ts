'use client'

import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { listTopLevelCategories } from '@/features/browse/browse'

export function useCategoryName(categorySlug: string | null): string | null {
  const { data: categories } = useCategories()
  if (categorySlug === null) return null
  const category = listTopLevelCategories(categories ?? []).find(
    ({ slug }) => slug === categorySlug,
  )
  return category?.name ?? categorySlug
}
