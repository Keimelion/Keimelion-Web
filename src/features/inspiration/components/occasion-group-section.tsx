import { OccasionIcon } from '@/components/shared/occasion-icon'
import { CardCarousel } from '@/features/inspiration/components/card-carousel'
import { TextLink } from '@/features/inspiration/components/text-link'
import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import type { OccasionGroup } from '@/features/inspiration/inspiration'
import { buildInspirationOccasionPath } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

const MAX_LISTS_PER_GROUP = 3

interface OccasionGroupSectionProps {
  group: OccasionGroup
}

export async function OccasionGroupSection({
  group: { occasion, lists },
}: OccasionGroupSectionProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const paper = getOccasionPaper(occasion.slug)
  const copyValues = toOccasionCopyValues(occasion)
  const titleId = `inspiration-${occasion.slug}`
  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-2.5 lg:gap-4">
      <div className="flex min-w-0 items-center gap-2.5 lg:gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-[30px] shrink-0 items-center justify-center rounded-[10px] text-ink lg:size-11 lg:rounded-[14px]',
            OCCASION_PAPER_CLASS_NAMES[paper].paper,
          )}
        >
          <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-4 lg:size-5" />
        </span>
        <h2 id={titleId} className="min-w-0 text-[22px] leading-7 lg:text-[32px] lg:leading-9">
          {t('inspiration.occasion.name', copyValues)}
        </h2>
        <p className="hidden font-mono text-sm text-muted-foreground lg:block">
          {t('inspiration.occasion.list_count', { count: lists.length })}
        </p>
        <span className="ml-auto">
          <TextLink href={buildInspirationOccasionPath(occasion.slug)}>
            <span aria-hidden="true" className="lg:hidden">
              {t('inspiration.occasion.all_lists_short')}
            </span>
            <span className="max-lg:sr-only">
              {t('inspiration.occasion.all_lists', copyValues)}
            </span>
          </TextLink>
        </span>
      </div>
      <CardCarousel lists={lists.slice(0, MAX_LISTS_PER_GROUP)} hasOccasion={false} />
    </section>
  )
}
