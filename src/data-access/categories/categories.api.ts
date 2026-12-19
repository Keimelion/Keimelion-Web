import type { CategoryTreeNodeParsed } from '@keimelion/sdk/schemas'
import { apiClient } from '@/data-access/_shared/client'

export async function fetchCategories(): Promise<CategoryTreeNodeParsed[]> {
  const { categories } = await apiClient.categories.list()
  return categories
}
