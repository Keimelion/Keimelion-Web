import { ClampSizes } from '@/features/inspiration/clamp-sizes'
import { Breadcrumb } from '@/components/shared/breadcrumb'
import type { BreadcrumbLink } from '@/components/shared/breadcrumb'
import { ClampedText } from '@/features/inspiration/components/clamped-text'
import { InspirationCover } from '@/features/inspiration/components/inspiration-cover'
import { findLatestUpdate, toOccasionCopyValues } from '@/features/inspiration/inspiration'
import type { InspirationList, InspirationOccasion } from '@/features/inspiration/inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import {
  getOccasionPaper,
  OCCASION_PAPER_CLASS_NAMES,
  OccasionPapers,
} from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const COVER_SIZES = '230px'
const COVER_CLASS_NAMES = ['top-6 left-0 -rotate-5', 'top-0 right-0 rotate-4'] as const

const PAPER_BLEED_CLASS_NAMES: Readonly<Record<OccasionPaper, string>> = {
  [OccasionPapers.LILAC]: 'shadow-[0_0_0_100vmax_var(--paper-lilac)]',
  [OccasionPapers.ROSE]: 'shadow-[0_0_0_100vmax_var(--paper-rose)]',
  [OccasionPapers.SKY]: 'shadow-[0_0_0_100vmax_var(--paper-sky)]',
  [OccasionPapers.MUSTARD]: 'shadow-[0_0_0_100vmax_var(--paper-mustard)]',
  [OccasionPapers.MINT]: 'shadow-[0_0_0_100vmax_var(--paper-mint)]',
}

interface OccasionHeaderProps {
  occasion: InspirationOccasion
  lists: readonly InspirationList[]
  breadcrumbLinks: readonly BreadcrumbLink[]
}

export async function OccasionHeader({
  occasion,
  lists,
  breadcrumbLinks,
}: OccasionHeaderProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const paper = getOccasionPaper(occasion.slug)
  const copyValues = toOccasionCopyValues(occasion)
  return (
    <header
      className={cn(
        'flex items-center justify-between gap-10 pt-5 pb-6 text-ink [clip-path:inset(0_-100vmax)] lg:pt-7 lg:pb-10',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
        PAPER_BLEED_CLASS_NAMES[paper],
      )}
    >
      <div className="flex max-w-[690px] min-w-0 flex-col gap-2.5 lg:gap-3">
        <Breadcrumb
          label={t('inspiration.breadcrumb.label')}
          links={breadcrumbLinks}
          currentLabel={t('inspiration.occasion.name', copyValues)}
        />
        <p className="font-hand text-2xl leading-6 font-semibold text-hand-on-paper lg:text-kicker">
          {t('inspiration.occasion.kicker', copyValues)}
        </p>
        <h1 className="text-[34px] leading-9 text-balance lg:text-[58px] lg:leading-[60px]">
          {t('inspiration.occasion.title', copyValues)}
        </h1>
        <ClampedText
          lines={ClampSizes.TWO_LINES}
          paragraphs={[
            t('inspiration.occasion.intro', copyValues),
            t('inspiration.occasion.intro_more'),
          ]}
          className="text-base leading-6 lg:text-[17px] lg:leading-[27px]"
          buttonClassName="text-hand-on-paper dark:text-hand-on-paper"
        />
        <OccasionMeta lists={lists} />
      </div>
      <div aria-hidden="true" className="relative hidden h-60 w-[400px] shrink-0 xl:block">
        {COVER_CLASS_NAMES.map((className) => (
          <span key={className} className={cn('absolute w-[220px]', className)}>
            <InspirationCover
              cover={null}
              seed={className}
              occasionSlug={occasion.slug}
              sizes={COVER_SIZES}
              className="h-[200px] w-full rounded-card shadow-float"
            />
          </span>
        ))}
      </div>
    </header>
  )
}

interface OccasionMetaProps {
  lists: readonly InspirationList[]
}

async function OccasionMeta({ lists }: OccasionMetaProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  const latestUpdate = findLatestUpdate(lists)
  if (latestUpdate === null) return null
  return (
    <p className="font-mono text-[13px] leading-5">
      {[
        t('inspiration.occasion.list_count', { count: lists.length }),
        t('inspiration.occasion.updated', { count: lists.length, date: latestUpdate.getTime() }),
      ].join(t('common.separator'))}
    </p>
  )
}
