'use client'

import type { InspirationListSummaryParsed } from '@keimelion/sdk/schemas'
import { AppLink } from '@/components/shared/app-link'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { buildExamplePath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface OtherExamplesProps {
  examples: readonly InspirationListSummaryParsed[]
}

export function OtherExamples({ examples }: OtherExamplesProps): React.JSX.Element | null {
  const t = useTranslate()
  if (examples.length === 0) return null
  return (
    <nav aria-labelledby="other-examples" className="flex min-w-0 flex-col gap-2.5">
      <h2 id="other-examples" className="font-sans text-base font-bold tracking-normal">
        {t('examples.others.title')}
      </h2>
      <ul className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:px-0">
        {examples.map((example) => {
          const paper = getOccasionPaper(example.occasionType?.slug ?? null)
          return (
            <li key={example.id} className="shrink-0">
              <AppLink
                href={buildExamplePath(example.slug)}
                className="flex min-h-11 items-center gap-3 rounded-[18px] bg-raised p-2.5 pr-4 outline-none hover:shadow-card focus-ring"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl text-ink',
                    OCCASION_PAPER_CLASS_NAMES[paper].paper,
                  )}
                >
                  <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-6" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-bold">{example.title}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {t('examples.card.gift_count', { count: example.itemCount })}
                  </span>
                </span>
              </AppLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
