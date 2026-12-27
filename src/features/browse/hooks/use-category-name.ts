'use client'

import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { findCategoryName } from '@/features/browse/browse'

export function useCategoryName(categorySlug: string | null): string | null {
  const { data: categories, isPending } = useCategories()
  if (categorySlug === null || isPending) return null
  return findCategoryName(categories ?? [], categorySlug) ?? categorySlug
}
