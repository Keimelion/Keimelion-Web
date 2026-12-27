import type { CategoriesListResponseInput, ItemsListResponseInput } from '@keimelion/sdk/schemas'
import { HEADPHONES_ITEM } from './api-fixtures'

type CatalogItemFixture = ItemsListResponseInput['items'][number]

const ROOT_CATEGORIES = [
  ['electronics', 'Electronics'],
  ['fashion-accessories', 'Fashion & Accessories'],
  ['home-decor', 'Home & Decor'],
  ['books-media', 'Books & Media'],
  ['sports-leisure', 'Sports & Leisure'],
  ['beauty-health', 'Beauty & Health'],
  ['toys-games', 'Toys & Games'],
  ['food-beverages', 'Food & Beverages'],
  ['travel', 'Travel'],
  ['other', 'Other'],
] as const

export const ROOT_CATEGORY_NAMES: readonly string[] = ROOT_CATEGORIES.map(([, name]) => name)

const ROOT_CATEGORY_FIXTURES: CategoriesListResponseInput['categories'] = ROOT_CATEGORIES.map(
  ([slug, name], position) => ({
    id: `50000000-0000-4000-8000-${String(position).padStart(12, '0')}`,
    parentId: null,
    name,
    slug,
    depth: 0,
    children: [],
  }),
)

export const ROOT_CATEGORIES_RESPONSE: CategoriesListResponseInput = {
  categories: ROOT_CATEGORY_FIXTURES,
}

const FULL_GRID_ITEMS: CatalogItemFixture[] = ROOT_CATEGORY_FIXTURES.map(
  ({ id, parentId, name, slug, depth }, position) => ({
    ...HEADPHONES_ITEM,
    id: `60000000-0000-4000-8000-${String(position).padStart(12, '0')}`,
    name: `${name} gift`,
    categories: [{ id, parentId, name, slug, depth }],
    tags: [],
  }),
)

export const FULL_GRID_RESPONSE: ItemsListResponseInput = {
  items: FULL_GRID_ITEMS,
  pagination: { page: 1, limit: 12, total: FULL_GRID_ITEMS.length, totalPages: 1 },
}
