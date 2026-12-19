'use client'

import { CloseIcon } from '@/components/icons'
import type { BrowseFilters } from '@/features/browse/browse'
import { useCatalogTags } from '@/features/browse/hooks/use-catalog-tags'
import { useCategoryName } from '@/features/browse/hooks/use-category-name'
import { useTranslate } from '@/lib/i18n/use-translate'

interface AppliedFiltersProps {
  filters: BrowseFilters
  onRemoveCategory: () => void
  onRemoveTag: () => void
  onClearAll: () => void
}

export function AppliedFilters({
  filters,
  onRemoveCategory,
  onRemoveTag,
  onClearAll,
}: AppliedFiltersProps): React.JSX.Element {
  const t = useTranslate()
  const categoryName = useCategoryName(filters.categorySlug)
  const tagsQuery = useCatalogTags()
  const tagName =
    tagsQuery.data?.find(({ slug }) => slug === filters.tagSlug)?.name ?? filters.tagSlug
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {categoryName === null ? null : (
        <AppliedFilter name={categoryName} onRemove={onRemoveCategory} />
      )}
      {tagName === null ? null : <AppliedFilter name={tagName} onRemove={onRemoveTag} />}
      <button
        type="button"
        onClick={onClearAll}
        className="touch-target cursor-pointer rounded-sm px-1 text-xs font-bold text-brand underline underline-offset-3 outline-none focus-ring"
      >
        {t('browse.filters.clear_all')}
      </button>
    </div>
  )
}

interface AppliedFilterProps {
  name: string
  onRemove: () => void
}

function AppliedFilter({ name, onRemove }: AppliedFilterProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <button
      type="button"
      onClick={onRemove}
      className="touch-target inline-flex h-[30px] max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-pill bg-inverse pr-1.5 pl-3 text-xs font-bold text-on-inverse transition-press outline-none focus-ring active:scale-[0.96]"
    >
      <span className="sr-only">{t('browse.filters.remove')}</span>{' '}
      <span className="truncate">{name}</span>
      <span className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-pill bg-on-inverse/20">
        <CloseIcon className="size-2.5" />
      </span>
    </button>
  )
}
