import type { CategoryTreeNodeParsed } from '@keimelion/sdk/schemas'

export function flattenCategories(
  categories: readonly CategoryTreeNodeParsed[],
): CategoryTreeNodeParsed[] {
  return categories.flatMap((category) => [category, ...flattenCategories(category.children)])
}

export function pickCategoryChoices(
  categories: readonly CategoryTreeNodeParsed[],
  selectedIds: readonly string[],
): CategoryTreeNodeParsed[] {
  const selectedChildren = flattenCategories(categories).filter(
    ({ id, parentId }) => parentId !== null && selectedIds.includes(id),
  )
  return [...categories, ...selectedChildren]
}

export function findCategoryNames(
  categories: readonly CategoryTreeNodeParsed[],
  selectedIds: readonly string[],
): string[] {
  return flattenCategories(categories)
    .filter(({ id }) => selectedIds.includes(id))
    .map(({ name }) => name)
}
