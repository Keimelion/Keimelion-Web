'use client'

import { Skeleton } from '@/components/ui/skeleton'
import { useCategories } from '@/features/add-gift/hooks/use-categories'
import { listTopLevelCategories } from '@/features/browse/browse'
import { ALL_CATEGORIES_LOOK, getCategoryLook } from '@/features/browse/category-look'
import { useRevealSelected } from '@/features/browse/hooks/use-reveal-selected'
import { useTranslate } from '@/lib/i18n/use-translate'
import { SHELF_COLUMN_CLASS_NAME, ShelfObject } from './shelf-object'

const SKELETON_OBJECT_KEYS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'] as const

interface CategoryShelfProps {
  categorySlug: string | null
  onCategorySlugChange: (categorySlug: string | null) => void
}

export function CategoryShelf({
  categorySlug,
  onCategorySlugChange,
}: CategoryShelfProps): React.JSX.Element {
  const t = useTranslate()
  const { data, isPending } = useCategories()
  const categories = listTopLevelCategories(data ?? [])
  const scrollerRef = useRevealSelected<HTMLDivElement>([categorySlug, categories.length].join(':'))
  return (
    <div className="category-shelf">
      <div ref={scrollerRef} className="shelf-scroller scroll-smooth">
        <div
          role="group"
          aria-label={t('browse.filters.category')}
          className="mx-auto flex w-full max-w-desktop min-w-min px-2 lg:px-12 xl:px-24"
        >
          <ShelfObject
            name={t('browse.filters.all_categories')}
            look={ALL_CATEGORIES_LOOK}
            isSelected={categorySlug === null}
            onSelect={() => {
              onCategorySlugChange(null)
            }}
          />
          {categories.map(({ slug, name }) => (
            <ShelfObject
              key={slug}
              name={name}
              look={getCategoryLook([slug])}
              isSelected={slug === categorySlug}
              onSelect={() => {
                onCategorySlugChange(slug)
              }}
            />
          ))}
          {isPending ? (
            <ShelfSkeleton loadingLabel={t('browse.filters.categories_loading')} />
          ) : null}
        </div>
      </div>
    </div>
  )
}

interface ShelfSkeletonProps {
  loadingLabel: string
}

function ShelfSkeleton({ loadingLabel }: ShelfSkeletonProps): React.JSX.Element {
  return (
    <>
      <span role="status" className="sr-only">
        {loadingLabel}
      </span>
      {SKELETON_OBJECT_KEYS.map((objectKey) => (
        <span key={objectKey} aria-hidden="true" className={SHELF_COLUMN_CLASS_NAME}>
          <span className="flex h-24 items-end lg:h-[134px]">
            <Skeleton className="size-14 rounded-xl lg:size-20" />
          </span>
          <Skeleton className="h-9 w-[72px] rounded-md lg:h-[38px] lg:w-20" />
        </span>
      ))}
    </>
  )
}
