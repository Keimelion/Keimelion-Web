import { MAX_ITEM_SEARCH_QUERY_LENGTH } from '@keimelion/sdk/schemas'
import { z } from 'zod'
import { BrowseBudgets, BrowseSorts } from '@/features/browse/browse'
import type { BrowseBudget, BrowseSort } from '@/features/browse/browse'

const FILTER_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const addItemIdParamSchema = z.guid()

const searchQueryParamSchema = z
  .string()
  .transform((value) => value.trim().slice(0, MAX_ITEM_SEARCH_QUERY_LENGTH).trim())
  .catch('')

const filterSlugParamSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(FILTER_SLUG_PATTERN)
  .nullable()
  .catch(null)

const budgetParamSchema = z.enum(BrowseBudgets).catch(BrowseBudgets.ALL)

const sortParamSchema = z.enum(BrowseSorts).catch(BrowseSorts.POPULAR)

export function parseAddItemIdParam(value: string | null): string | null {
  const parsed = addItemIdParamSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

export function parseSearchQueryParam(value: string | null): string {
  return searchQueryParamSchema.parse(value)
}

export function parseCategoryParam(value: string | null): string | null {
  return filterSlugParamSchema.parse(value)
}

export function parseTagParam(value: string | null): string | null {
  return filterSlugParamSchema.parse(value)
}

export function parseSortParam(value: string | null): BrowseSort {
  return sortParamSchema.parse(value)
}

export function parseBudgetParam(value: string | null): BrowseBudget {
  return budgetParamSchema.parse(value)
}
