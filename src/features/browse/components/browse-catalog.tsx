'use client'

import { useBrowseFilters } from '@/features/browse/hooks/use-browse-filters'
import { useProductSheet } from '@/features/browse/hooks/use-product-sheet'
import { useResumeAdd } from '@/features/browse/hooks/use-resume-add'
import { useIsScrolledPast } from '@/lib/use-is-scrolled-past'
import { BrowseStage } from './browse-stage'
import { BudgetFilter } from './budget-filter'
import { CatalogResults } from './catalog-results'
import { CategoryShelf } from './category-shelf'
import { CompactBrowseBar } from './compact-browse-bar'
import { ProductSheet } from './product-sheet'
import { SearchBar } from './search-bar'
import { SortSelect } from './sort-select'

export function BrowseCatalog(): React.JSX.Element {
  const sheet = useProductSheet()
  const filterBar = useIsScrolledPast<HTMLDivElement>()
  const { filters, setQuery, setCategorySlug, setBudget, setSort, clearTag, clearFilters } =
    useBrowseFilters()
  useResumeAdd(sheet)
  return (
    <div className="flex min-w-0 flex-col">
      <BrowseStage
        categorySlug={filters.categorySlug}
        search={<SearchBar query={filters.query} onQueryChange={setQuery} />}
        shelf={
          <CategoryShelf
            categorySlug={filters.categorySlug}
            onCategorySlugChange={setCategorySlug}
          />
        }
      />
      <div
        ref={filterBar.ref}
        className="relative -mt-3 flex min-w-0 flex-col gap-2 rounded-[22px] bg-raised p-2 shadow-float lg:-mt-[34px] lg:rounded-[30px] xl:flex-row xl:items-center xl:gap-4 xl:p-1.5 xl:pr-2.5 dark:shadow-[0_0_0_1px_var(--rule)]"
      >
        <BudgetFilter budget={filters.budget} isCompact={false} onBudgetChange={setBudget} />
        <SortSelect sort={filters.sort} onSortChange={setSort} />
      </div>
      <CatalogResults
        sheet={sheet}
        filters={filters}
        onClearTag={clearTag}
        onClearFilters={clearFilters}
      />
      {filterBar.isScrolledPast ? (
        <CompactBrowseBar
          categorySlug={filters.categorySlug}
          budget={filters.budget}
          onBudgetChange={setBudget}
        />
      ) : null}
      <ProductSheet sheet={sheet} />
    </div>
  )
}
