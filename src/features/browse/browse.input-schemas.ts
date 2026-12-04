import { MAX_ITEM_SEARCH_QUERY_LENGTH } from '@keimelion/sdk/schemas'
import { z } from 'zod'

const CATEGORY_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const addItemIdParamSchema = z.guid()

const searchQueryParamSchema = z
  .string()
  .transform((value) => value.trim().slice(0, MAX_ITEM_SEARCH_QUERY_LENGTH).trim())
  .catch('')

const categoryParamSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(CATEGORY_SLUG_PATTERN)
  .nullable()
  .catch(null)

export function parseAddItemIdParam(value: string | null): string | null {
  const parsed = addItemIdParamSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

export function parseSearchQueryParam(value: string | null): string {
  return searchQueryParamSchema.parse(value)
}

export function parseCategoryParam(value: string | null): string | null {
  return categoryParamSchema.parse(value)
}
