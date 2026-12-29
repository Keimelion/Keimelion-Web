'use client'

import { useId } from 'react'
import { useOverflow } from '@/features/inspiration/hooks/use-overflow'
import { useUnfold } from '@/features/inspiration/hooks/use-unfold'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const PROBABLE_OVERFLOW_LENGTH = 135

interface ListStoryProps {
  paragraphs: readonly string[]
}

export function ListStory({ paragraphs }: ListStoryProps): React.JSX.Element | null {
  const t = useTranslate()
  const textId = useId()
  const { containerRef, isExpanded, isFullTextShown, toggle } = useUnfold()
  const [opening = '', ...others] = paragraphs
  const { ref, isOverflowing } = useOverflow<HTMLParagraphElement>(
    opening.length > PROBABLE_OVERFLOW_LENGTH,
    isFullTextShown,
  )
  if (paragraphs.length === 0) return null
  return (
    <div className="relative flex min-w-0 flex-col items-start rounded-[24px] bg-raised px-[18px] pt-[18px] pb-2.5 shadow-float lg:-mt-[34px] lg:rounded-[28px] lg:px-7 lg:pt-6 lg:pb-5 dark:shadow-[0_0_0_1px_var(--rule)]">
      <div
        ref={containerRef}
        id={textId}
        className="flex w-full flex-col gap-3 overflow-hidden pb-2 text-base leading-6 wrap-anywhere lg:text-[17px] lg:leading-[26px]"
      >
        <p ref={ref} className={cn('shrink-0', !isFullTextShown && 'max-[760px]:line-clamp-3')}>
          {opening}
        </p>
        {others.map((paragraph, position) => (
          <p
            key={`${String(position)}-${paragraph}`}
            className={cn('shrink-0', !isFullTextShown && 'hidden')}
          >
            {paragraph}
          </p>
        ))}
      </div>
      {others.length > 0 || isOverflowing ? (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={textId}
          onClick={toggle}
          className="min-h-11 cursor-pointer rounded-sm text-[15px] font-bold text-hand underline underline-offset-4 outline-none focus-ring"
        >
          {isExpanded ? t('inspiration.list.read_less') : t('inspiration.list.read_more')}
        </button>
      ) : null}
    </div>
  )
}
