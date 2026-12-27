'use client'

import { BROWSE_BUDGET_CHOICES, BrowseBudgets } from '@/features/browse/browse'
import type { BrowseBudget } from '@/features/browse/browse'
import { useRevealSelected } from '@/features/browse/hooks/use-reveal-selected'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface BudgetStyle {
  labelId: MessageId
  colorClassName: string
}

const BUDGET_STYLES: Readonly<Record<BrowseBudget, BudgetStyle>> = {
  [BrowseBudgets.ALL]: {
    labelId: 'browse.budget.all',
    colorClassName: 'bg-surface dark:bg-sunken',
  },
  [BrowseBudgets.UNDER_20]: {
    labelId: 'browse.budget.under_20',
    colorClassName: 'bg-paper-mint',
  },
  [BrowseBudgets.FROM_20_TO_50]: {
    labelId: 'browse.budget.from_20_to_50',
    colorClassName: 'bg-paper-rose',
  },
  [BrowseBudgets.FROM_50_TO_100]: {
    labelId: 'browse.budget.from_50_to_100',
    colorClassName: 'bg-paper-lilac',
  },
  [BrowseBudgets.OVER_100]: {
    labelId: 'browse.budget.over_100',
    colorClassName: 'bg-paper-mustard',
  },
}

interface BudgetFilterProps {
  budget: BrowseBudget
  isCompact: boolean
  onBudgetChange: (budget: BrowseBudget) => void
}

export function BudgetFilter({
  budget,
  isCompact,
  onBudgetChange,
}: BudgetFilterProps): React.JSX.Element {
  const t = useTranslate()
  const scrollerRef = useRevealSelected<HTMLDivElement>(budget)
  return (
    <div
      ref={scrollerRef}
      role="group"
      aria-label={t('browse.budget.label')}
      className="flex min-w-0 gap-2 overflow-x-auto scroll-smooth p-1 [scrollbar-width:none]"
    >
      {BROWSE_BUDGET_CHOICES.map((choice) => (
        <button
          key={choice}
          type="button"
          aria-pressed={choice === budget}
          onClick={() => {
            onBudgetChange(choice)
          }}
          className={cn(
            'shrink-0 cursor-pointer rounded-pill text-[15px] font-bold whitespace-nowrap transition-[translate,background-color] duration-300 ease-spring outline-none focus-ring hover:-translate-y-[3px]',
            isCompact ? 'h-11 px-3.5' : 'h-12 px-[18px]',
            choice === budget
              ? 'bg-inverse text-on-inverse'
              : cn('text-ink', BUDGET_STYLES[choice].colorClassName),
          )}
        >
          {t(BUDGET_STYLES[choice].labelId)}
        </button>
      ))}
    </div>
  )
}
