import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import Link from 'next/link'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { buildInspirationCards } from '@/features/home/inspiration'
import type { InspirationCard } from '@/features/home/inspiration'
import { AppPaths, buildNewListPath } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { HomeSectionHeader } from './home-section-header'

interface InspirationSectionProps {
  occasionTypes: OccasionTypesListResponseParsed
  isSignedIn: boolean
}

export async function InspirationSection({
  occasionTypes,
  isSignedIn,
}: InspirationSectionProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  const cards = buildInspirationCards(occasionTypes)
  if (cards.length === 0) return null
  return (
    <section aria-labelledby="home-inspiration" className="flex flex-col gap-2.5 lg:gap-3.5">
      <HomeSectionHeader
        titleId="home-inspiration"
        title={t('home.inspiration.title')}
        kicker={t('home.inspiration.kicker')}
        action={null}
      />
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:gap-4 lg:px-0">
        {cards.map((card) => (
          <InspirationCardItem key={card.occasion.id} card={card} isSignedIn={isSignedIn} />
        ))}
      </ul>
    </section>
  )
}

interface InspirationCardItemProps {
  card: InspirationCard
  isSignedIn: boolean
}

async function InspirationCardItem({
  card,
  isSignedIn,
}: InspirationCardItemProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const paper = getOccasionPaper(card.occasion.slug)
  const newListPath = buildNewListPath(card.occasion.id)
  return (
    <li
      className={cn(
        'relative flex w-[170px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] text-ink lg:w-[250px]',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <span className="flex h-[88px] items-center justify-center lg:h-[130px]">
        <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-14 lg:size-20" />
      </span>
      <span className="flex flex-1 flex-col gap-[3px] bg-raised px-4 pt-3.5 pb-4">
        <span className="font-mono text-label text-muted-foreground uppercase">
          {card.occasion.label}
        </span>
        <h3 className="text-[19px] leading-[22px]">
          <Link
            href={
              isSignedIn ? newListPath : buildAuthPathKeepingReturn(AppPaths.SIGNUP, newListPath)
            }
            className="outline-none after:absolute after:inset-0 after:rounded-[24px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
          >
            {t(card.titleId)}
          </Link>
        </h3>
        <span className="font-mono text-xs text-muted-foreground">
          {t('home.inspiration.start')}
        </span>
      </span>
    </li>
  )
}
