'use client'

import { ChevronDownIcon, SearchIcon } from '@/components/icons'
import { BROWSE_SEARCH_INPUT_ID } from '@/features/browse/components/search-bar'
import { useCategoryName } from '@/features/browse/hooks/use-category-name'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useShouldReduceMotion } from '@/lib/motion'

interface CompactBrowseBarProps {
  categorySlug: string | null
  controls: React.ReactNode
}

export function CompactBrowseBar({
  categorySlug,
  controls,
}: CompactBrowseBarProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const categoryName = useCategoryName(categorySlug)
  const scrollToTop = (): void => {
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'instant' : 'smooth' })
  }
  return (
    <div className="lg:hidden">
      <div className="fixed inset-x-0 top-0 z-30 bg-surface pt-[env(safe-area-inset-top)] shadow-card">
        <div className="mx-auto flex min-w-0 items-center gap-2 px-4 py-2 md:max-w-tablet">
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
            <span className="inline-flex h-[34px] min-w-0 items-center rounded-pill bg-brand px-3.5 text-[13px] font-semibold text-on-brand">
              <span className="truncate">{categoryName}</span>
            </span>
          )}
          <div className="ml-auto flex shrink-0 items-center gap-2">{controls}</div>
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
