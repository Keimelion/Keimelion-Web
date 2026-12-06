'use client'

import { useCatalogTags } from '@/features/browse/hooks/use-catalog-tags'
import { useTranslate } from '@/lib/i18n/use-translate'
import { FilterSection } from './filter-section'

interface TagFilterProps {
  tagSlug: string | null
  onTagSlugChange: (tagSlug: string | null) => void
}

export function TagFilter({ tagSlug, onTagSlugChange }: TagFilterProps): React.JSX.Element | null {
  const t = useTranslate()
  const tagsQuery = useCatalogTags()
  if (tagsQuery.isError || tagsQuery.data?.length === 0) return null
  return (
    <FilterSection
      title={t('browse.filters.tag')}
      allLabel={t('browse.filters.all_tags')}
      loadingLabel={t('browse.filters.tags_loading')}
      choices={tagsQuery.data ?? null}
      selectedSlug={tagSlug}
      onSelectedSlugChange={onTagSlugChange}
    />
  )
}
