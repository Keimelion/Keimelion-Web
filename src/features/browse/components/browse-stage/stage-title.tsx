'use client'

import { Skeleton } from '@/components/ui/skeleton'
import { getStageLook } from '@/features/browse/category-look'
import { useCategoryName } from '@/features/browse/hooks/use-category-name'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { RotatingWords } from './rotating-words'

const LONG_NAME_LENGTH = 14

interface StageTitleProps {
  categorySlug: string | null
}

export function StageTitle({ categorySlug }: StageTitleProps): React.JSX.Element {
  const t = useTranslate()
  const categoryName = useCategoryName(categorySlug)
  if (categorySlug === null) {
    return (
      <h1 className="flex min-h-[92px] flex-col items-center justify-center text-[39px] leading-[44px] lg:min-h-20 lg:flex-row lg:gap-5 lg:text-[72px] lg:leading-[80px]">
        <span>{t('browse.arrival.title')}</span> <RotatingWords />
      </h1>
    )
  }
  const CategoryObject = getStageLook(categorySlug).object
  return (
    <h1
      className={cn(
        'flex min-h-[92px] items-center justify-center gap-3 text-left lg:min-h-20 lg:gap-5 lg:text-[72px] lg:leading-[80px]',
        (categoryName?.length ?? 0) > LONG_NAME_LENGTH
          ? 'text-[30px] leading-[34px]'
          : 'text-[39px] leading-[44px]',
      )}
    >
      <span
        key={categorySlug}
        aria-hidden="true"
        className="category-badge flex size-[72px] shrink-0 items-center justify-center rounded-pill bg-object-cream/50 lg:size-20 dark:bg-object-cream/86"
      >
        <CategoryObject className="object-sticker size-12 lg:size-[54px]" />
      </span>
      {categoryName === null ? (
        <>
          <span className="sr-only">{t('common.nav.browse')}</span>
          <Skeleton className="h-10 w-40 lg:h-16 lg:w-72" />
        </>
      ) : (
        <span className="min-w-0 wrap-anywhere">{categoryName}</span>
      )}
    </h1>
  )
}
