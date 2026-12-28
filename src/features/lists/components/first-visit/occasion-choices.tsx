'use client'

import type {
  OccasionTypesListResponseParsed,
  OccasionTypeSummaryParsed,
} from '@keimelion/sdk/schemas'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface OccasionChoicesProps {
  occasionTypes: OccasionTypesListResponseParsed
  selectedId: string | null
  isDisabled: boolean
  onPick: (occasion: OccasionTypeSummaryParsed) => void
}

export function OccasionChoices({
  occasionTypes,
  selectedId,
  isDisabled,
  onPick,
}: OccasionChoicesProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div
      role="group"
      aria-label={t('lists.first_visit.occasions')}
      className="mt-4 grid grid-cols-1 gap-2 min-[761px]:mt-5 min-[761px]:grid-cols-3 min-[761px]:gap-3 min-[1081px]:grid-cols-5"
    >
      {occasionTypes.map((occasion) => (
        <OccasionChoice
          key={occasion.id}
          occasion={occasion}
          isSelected={occasion.id === selectedId}
          isDisabled={isDisabled}
          onPick={onPick}
        />
      ))}
    </div>
  )
}

interface OccasionChoiceProps {
  occasion: OccasionTypeSummaryParsed
  isSelected: boolean
  isDisabled: boolean
  onPick: (occasion: OccasionTypeSummaryParsed) => void
}

function OccasionChoice({
  occasion,
  isSelected,
  isDisabled,
  onPick,
}: OccasionChoiceProps): React.JSX.Element {
  const paper = getOccasionPaper(occasion.slug)
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      disabled={isDisabled}
      onClick={() => {
        onPick(occasion)
      }}
      className={cn(
        'flex min-h-14 cursor-pointer items-center gap-3 rounded-[18px] px-4 py-2.5 text-left text-base leading-5 font-bold text-ink transition-[translate,box-shadow] duration-350 ease-spring focus-ring disabled:cursor-default min-[761px]:min-h-[76px] min-[761px]:rounded-[22px] motion-safe:enabled:hover:-translate-y-1',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
        isSelected && 'shadow-[0_0_0_3px_var(--raised),0_0_0_6px_var(--ink)]',
      )}
    >
      <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="mx-[3px] size-6 shrink-0" />
      <span>{occasion.label}</span>
    </button>
  )
}
