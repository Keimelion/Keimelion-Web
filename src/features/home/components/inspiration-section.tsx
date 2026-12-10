import Link from 'next/link'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { buildInspirationCards } from '@/features/home/inspiration'
import type { HomeInspiration, InspirationCard } from '@/features/home/inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { HomeSectionHeader } from './home-section-header'

interface InspirationSectionProps {
  inspiration: HomeInspiration
  isSignedIn: boolean
  action: React.ReactNode
}

export async function InspirationSection({
  inspiration,
  isSignedIn,
  action,
}: InspirationSectionProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  const cards = buildInspirationCards({ inspiration, isSignedIn, t })
  if (cards.length === 0) return null
  return (
    <section aria-labelledby="home-inspiration" className="flex flex-col gap-2.5 lg:gap-3.5">
      <HomeSectionHeader
        titleId="home-inspiration"
        title={t('home.inspiration.title')}
        kicker={t('home.inspiration.kicker')}
        action={action}
      />
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:gap-4 lg:px-0">
        {cards.map((card) => (
          <InspirationCardItem key={card.id} card={card} />
        ))}
      </ul>
    </section>
  )
}

interface InspirationCardItemProps {
  card: InspirationCard
}

function InspirationCardItem({ card }: InspirationCardItemProps): React.JSX.Element {
  const paper = getOccasionPaper(card.occasionSlug)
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
        <span className="font-mono text-label text-muted-foreground uppercase">{card.label}</span>
        <h3 className="text-[19px] leading-[22px]">
          <Link
            href={card.href}
            className="outline-none after:absolute after:inset-0 after:rounded-[24px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
          >
            {card.title}
          </Link>
        </h3>
        <span className="font-mono text-xs text-muted-foreground">{card.detail}</span>
      </span>
    </li>
  )
}
