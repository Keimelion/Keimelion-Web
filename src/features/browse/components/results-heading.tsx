'use client'

import { hasActiveFilters, resolveSortLabelId } from '@/features/browse/browse'
import type { BrowseFilters } from '@/features/browse/browse'
import { useTranslate } from '@/lib/i18n/use-translate'
import { AppliedTag } from './applied-tag'

interface ResultsHeadingProps {
  id: string
  filters: BrowseFilters
  total: number
  onClearTag: () => void
  onClearFilters: () => void
}

export function ResultsHeading({
  id,
  filters,
  total,
  onClearTag,
  onClearFilters,
}: ResultsHeadingProps): React.JSX.Element {
  const t = useTranslate()
  const count = t('browse.catalog.count', { count: total })
  const title = resolveTitle()
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 lg:gap-x-3.5">
      <h2
        id={id}
        className="min-w-0 text-2xl leading-[30px] wrap-anywhere lg:text-[38px] lg:leading-[42px]"
      >
        {title}
      </h2>
      {title === count ? null : (
        <p className="shrink-0 font-semibold text-muted-foreground">{count}</p>
      )}
      {filters.tagSlug === null ? null : (
        <AppliedTag tagSlug={filters.tagSlug} onRemove={onClearTag} />
      )}
      {hasActiveFilters(filters) ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="touch-target ml-auto h-11 shrink-0 cursor-pointer rounded-sm font-bold text-brand underline underline-offset-4 outline-none focus-ring dark:text-hand"
        >
          {t('browse.filters.clear_all')}
        </button>
      ) : null}
    </div>
  )

  function resolveTitle(): string {
    if (filters.query !== '') return t('browse.catalog.query_title', { query: filters.query })
    if (filters.categorySlug !== null) return count
    return t(resolveSortLabelId(filters.sort))
  }
}
