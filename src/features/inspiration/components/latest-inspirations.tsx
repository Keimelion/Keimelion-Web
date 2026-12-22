import { AppLink } from '@/components/shared/app-link'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { buildInspirationCards } from '@/features/home/inspiration'
import type { HomeInspiration, InspirationCard } from '@/features/home/inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { StarterLists } from '@/features/home/components/starter-lists'
import { HomeSectionHeader } from './home-section-header'

export const InspirationLayouts = {
  ROW: 'row',
  GRID: 'grid',
  STARTERS: 'starters',
} as const

export type InspirationLayout = (typeof InspirationLayouts)[keyof typeof InspirationLayouts]

interface InspirationSectionProps {
  layout?: InspirationLayout
  inspiration: HomeInspiration
  isSignedIn: boolean
  title: string
  kicker: string | null
  action: React.ReactNode
}

export async function InspirationSection({
  inspiration,
  isSignedIn,
  title,
  kicker,
  action,
  layout = InspirationLayouts.ROW,
}: InspirationSectionProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  if (layout === InspirationLayouts.STARTERS) {
    return (
      <StarterLists cards={buildInspirationCards({ inspiration, isSignedIn, t })} title={title} />
    )
  }
  const isGrid = layout === InspirationLayouts.GRID
  const cards = buildInspirationCards({ inspiration, isSignedIn, t })
  if (cards.length === 0) return null
  return (
    <section
      aria-labelledby="home-inspiration"
      className={cn('flex flex-col', isGrid ? 'gap-3 lg:gap-4' : 'gap-2.5 lg:gap-3.5')}
    >
      <HomeSectionHeader
        titleId="home-inspiration"
        title={title}
        kicker={kicker}
        action={action}
        titleClassName={isGrid ? 'lg:text-[26px]' : undefined}
      />
      <ul
        className={cn(
          '-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:gap-4 lg:px-0',
          isGrid && 'lg:grid lg:grid-cols-5 lg:overflow-visible',
        )}
      >
        {cards.map((card) => (
          <InspirationCardItem key={card.id} card={card} isGrid={isGrid} />
        ))}
      </ul>
    </section>
  )
}

interface InspirationCardItemProps {
  card: InspirationCard
  isGrid: boolean
}

function InspirationCardItem({ card, isGrid }: InspirationCardItemProps): React.JSX.Element {
  const paper = getOccasionPaper(card.occasionSlug)
  return (
    <li
      className={cn(
        'relative flex w-[170px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] text-ink',
        isGrid ? 'shadow-card lg:w-auto lg:rounded-[22px]' : 'lg:w-[250px]',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <span
        className={cn(
          'flex h-[88px] items-center justify-center',
          isGrid ? 'lg:h-[110px]' : 'lg:h-[130px]',
        )}
      >
        <OccasionIcon
          shape={OCCASION_SHAPE_BY_PAPER[paper]}
          className={isGrid ? 'size-14' : 'size-14 lg:size-20'}
        />
      </span>
      <span
        className={cn(
          'flex flex-1 flex-col gap-[3px] bg-raised',
          isGrid ? 'px-3.5 py-3' : 'px-4 pt-3.5 pb-4',
        )}
      >
        <span className="font-mono text-label text-muted-foreground uppercase">{card.label}</span>
        <h3 className="text-[19px] leading-[22px]">
          <AppLink
            href={card.href}
            className="outline-none after:absolute after:inset-0 after:rounded-[24px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
          >
            {card.title}
          </AppLink>
        </h3>
        <span className="font-mono text-xs text-muted-foreground">{card.detail}</span>
      </span>
    </li>
  )
}
