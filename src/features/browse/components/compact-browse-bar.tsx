'use client'

import { ChevronDownIcon, SearchIcon } from '@/components/icons'
import type { BrowseBudget } from '@/features/browse/browse'
import { getStageLook } from '@/features/browse/category-look'
import { BudgetFilter } from '@/features/browse/components/budget-filter'
import { BROWSE_SEARCH_INPUT_ID } from '@/features/browse/components/search-bar'
import { useCategoryName } from '@/features/browse/hooks/use-category-name'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useShouldReduceMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface CompactBrowseBarProps {
  categorySlug: string | null
  budget: BrowseBudget
  onBudgetChange: (budget: BrowseBudget) => void
}

export function CompactBrowseBar({
  categorySlug,
  budget,
  onBudgetChange,
}: CompactBrowseBarProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const categoryName = useCategoryName(categorySlug)
  const look = getStageLook(categorySlug)
  const CategoryObject = look.object
  const scrollToTop = (): void => {
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'instant' : 'smooth' })
  }
  return (
    <div className="lg:hidden">
      <div className="fixed inset-x-0 top-0 z-30 bg-surface pt-[env(safe-area-inset-top)] shadow-card">
        <div className="mx-auto flex min-w-0 items-center gap-2 px-4 py-1.5 md:max-w-tablet">
          <button
            type="button"
            onClick={() => {
              scrollToTop()
              document.getElementById(BROWSE_SEARCH_INPUT_ID)?.focus({ preventScroll: true })
            }}
            className="touch-target inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-pill bg-raised text-ink shadow-[inset_0_0_0_1.5px_var(--rule)] outline-none focus-ring"
          >
            <SearchIcon className="size-4" />
            <span className="sr-only">{t('browse.search.label')}</span>
          </button>
          {categoryName === null ? null : (
            <span
              className={cn(
                'inline-flex h-10 max-w-32 min-w-0 shrink-0 items-center gap-1.5 rounded-pill pr-3 pl-2 text-[13px] font-bold text-object-ink',
                look.colorClassName,
              )}
            >
              <CategoryObject className="size-6" />
              <span className="truncate">{categoryName}</span>
            </span>
          )}
          <BudgetFilter budget={budget} isCompact onBudgetChange={onBudgetChange} />
        </div>
      </div>
      <button
        type="button"
        onClick={scrollToTop}
        className="fab-slot z-30 inline-flex size-11 cursor-pointer items-center justify-center rounded-pill bg-inverse text-on-inverse shadow-float outline-none focus-ring"
      >
        <ChevronDownIcon className="size-5 rotate-180" />
        <span className="sr-only">{t('browse.catalog.back_to_top')}</span>
      </button>
    </div>
  )
}
