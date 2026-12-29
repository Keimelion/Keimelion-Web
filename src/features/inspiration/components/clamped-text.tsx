'use client'

import { useId } from 'react'
import { ClampSizes } from '@/features/inspiration/clamp-sizes'
import type { ClampSize } from '@/features/inspiration/clamp-sizes'
import { useOverflow } from '@/features/inspiration/hooks/use-overflow'
import { useUnfold } from '@/features/inspiration/hooks/use-unfold'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const CHARACTERS_PER_MOBILE_LINE = 45

const CLAMP_CLASS_NAMES: Readonly<Record<ClampSize, string>> = {
  [ClampSizes.TWO_LINES]: 'max-lg:line-clamp-2',
  [ClampSizes.THREE_LINES]: 'max-lg:line-clamp-3',
}

interface ClampedTextProps {
  paragraphs: readonly string[]
  lines: ClampSize
  className?: string | undefined
  buttonClassName?: string | undefined
}

export function ClampedText({
  paragraphs,
  lines,
  className,
  buttonClassName,
}: ClampedTextProps): React.JSX.Element {
  const t = useTranslate()
  const textId = useId()
  const { containerRef, isExpanded, isFullTextShown, toggle } = useUnfold()
  const isProbablyLong = paragraphs.join(' ').length > lines * CHARACTERS_PER_MOBILE_LINE
  const { ref, isOverflowing } = useOverflow<HTMLDivElement>(isProbablyLong, isFullTextShown)
  return (
    <div className="flex min-w-0 flex-col items-start gap-1.5">
      <div ref={containerRef} className="w-full overflow-hidden">
        <div
          ref={ref}
          id={textId}
          className={cn(
            'w-full wrap-anywhere [&>p+p]:mt-3',
            isFullTextShown ? null : CLAMP_CLASS_NAMES[lines],
            className,
          )}
        >
          {paragraphs.map((paragraph, position) => (
            <p key={`${String(position)}-${paragraph}`}>{paragraph}</p>
          ))}
        </div>
      </div>
      {isOverflowing ? (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={textId}
          onClick={toggle}
          className={cn(
            'touch-target cursor-pointer rounded-sm text-[15px] font-bold text-brand outline-none focus-ring lg:hidden dark:text-hand',
            buttonClassName,
          )}
        >
          {isExpanded ? t('inspiration.list.read_less') : t('inspiration.list.read_more')}
        </button>
      ) : null}
    </div>
  )
}
