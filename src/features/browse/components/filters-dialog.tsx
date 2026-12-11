'use client'

import { useState } from 'react'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { listTopLevelCategories } from '@/features/browse/browse'
import type { BrowseFilters } from '@/features/browse/browse'
import { FilterSection } from '@/features/browse/components/filter-section'
import { TagFilter } from '@/features/browse/components/tag-filter'
import { useCatalogCount } from '@/features/browse/hooks/use-catalog-count'
import { useTranslate } from '@/lib/i18n/use-translate'

type DraftFilters = Pick<BrowseFilters, 'categorySlug' | 'tagSlug'>

const NO_FILTERS: DraftFilters = { categorySlug: null, tagSlug: null }

interface FiltersDialogProps {
  filters: BrowseFilters
  onApply: (filters: DraftFilters) => void
  onClose: () => void
}

export function FiltersDialog({
  filters,
  onApply,
  onClose,
}: FiltersDialogProps): React.JSX.Element {
  const t = useTranslate()
  const [draft, setDraft] = useState<DraftFilters>({
    categorySlug: filters.categorySlug,
    tagSlug: filters.tagSlug,
  })
  const categoriesQuery = useCategories()
  const countQuery = useCatalogCount({ ...filters, ...draft })
  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t('browse.filters.title')}
      description={null}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              setDraft(NO_FILTERS)
            }}
          >
            {t('browse.filters.clear_all')}
          </Button>
          <Button
            className="lg:flex-1"
            onClick={() => {
              onApply(draft)
              onClose()
            }}
          >
            {countQuery.data === undefined
              ? t('browse.filters.show')
              : t('browse.filters.show_count', { count: countQuery.data })}
          </Button>
        </>
      }
    >
      {categoriesQuery.isError ? null : (
        <FilterSection
          title={t('browse.filters.category')}
          allLabel={t('browse.filters.all_categories')}
          loadingLabel={t('browse.filters.categories_loading')}
          choices={
            categoriesQuery.data === undefined ? null : listTopLevelCategories(categoriesQuery.data)
          }
          selectedSlug={draft.categorySlug}
          onSelectedSlugChange={(categorySlug) => {
            setDraft({ ...draft, categorySlug })
          }}
        />
      )}
      <TagFilter
        tagSlug={draft.tagSlug}
        onTagSlugChange={(tagSlug) => {
          setDraft({ ...draft, tagSlug })
        }}
      />
    </ResponsiveDialog>
  )
}
