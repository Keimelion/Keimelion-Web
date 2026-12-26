import { AppLink } from '@/components/shared/app-link'
import { ChevronRightIcon } from '@/components/icons'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import { buildInspirationOccasionPath } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

const TITLE_ID = 'inspiration-other-occasions'

interface OtherOccasionsProps {
  occasions: readonly InspirationOccasion[]
}

export async function OtherOccasions({
  occasions,
}: OtherOccasionsProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  if (occasions.length === 0) return null
  return (
    <nav
      aria-labelledby={TITLE_ID}
      className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:gap-6"
    >
      <h2 id={TITLE_ID} className="text-title">
        {t('inspiration.occasion.others')}
      </h2>
      <ul className="flex flex-wrap gap-2.5 lg:gap-3.5">
        {occasions.map((occasion) => {
          const paper = getOccasionPaper(occasion.slug)
          return (
            <li key={occasion.slug}>
              <AppLink
                href={buildInspirationOccasionPath(occasion.slug)}
                className={cn(
                  'inline-flex min-h-12 items-center gap-2 rounded-field px-[18px] text-base font-bold text-ink outline-none hover:brightness-95 focus-ring',
                  OCCASION_PAPER_CLASS_NAMES[paper].paper,
                )}
              >
                <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-4" />
                {t('inspiration.occasion.name', toOccasionCopyValues(occasion))}
                <ChevronRightIcon className="size-4" />
              </AppLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
