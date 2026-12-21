import { AppLink } from '@/components/shared/app-link'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import type { InspirationCard } from '@/features/home/inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { HomeSectionHeader } from './home-section-header'

const MAX_STARTER_LISTS = 5

interface StarterListsProps {
  cards: readonly InspirationCard[]
  title: string
}

export async function StarterLists({
  cards,
  title,
}: StarterListsProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  if (cards.length === 0) return null
  return (
    <section aria-labelledby="home-inspiration" className="flex flex-col gap-3.5">
      <HomeSectionHeader
        titleId="home-inspiration"
        title={title}
        kicker={null}
        action={null}
        titleClassName="lg:text-[26px]"
      />
      <ul className="grid grid-cols-5 gap-4">
        {cards.slice(0, MAX_STARTER_LISTS).map((card) => {
          const paper = getOccasionPaper(card.occasionSlug)
          return (
            <li
              key={card.id}
              className="relative flex min-w-0 flex-col overflow-hidden rounded-[20px] bg-raised text-ink shadow-card"
            >
              <span
                className={cn(
                  'flex h-24 items-center justify-center',
                  OCCASION_PAPER_CLASS_NAMES[paper].paper,
                )}
              >
                <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-11" />
              </span>
              <span className="flex flex-col gap-0.5 px-3.5 py-3">
                <span className="font-mono text-[10px] leading-4 tracking-wide text-muted-foreground uppercase">
                  {[card.label, card.detail].join(t('common.separator'))}
                </span>
                <h3 className="font-sans text-base leading-6 font-bold tracking-normal wrap-anywhere">
                  <AppLink
                    href={card.href}
                    className="outline-none after:absolute after:inset-0 after:rounded-[20px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
                  >
                    {card.title}
                  </AppLink>
                </h3>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
