import { CardCarousel } from '@/features/inspiration/components/card-carousel'
import type { InspirationList } from '@/features/inspiration/inspiration'

const TITLE_ID = 'inspiration-related'

interface RelatedListsProps {
  title: string
  kicker: string | null
  lists: readonly InspirationList[]
}

export function RelatedLists({
  title,
  kicker,
  lists,
}: RelatedListsProps): React.JSX.Element | null {
  if (lists.length === 0) return null
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex min-w-0 flex-col gap-3 bg-sunken pt-7 pb-3 shadow-[0_0_0_100vmax_var(--sunken)] [clip-path:inset(0_-100vmax)] lg:gap-4 lg:pt-9 lg:pb-11"
    >
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <h2 id={TITLE_ID} className="text-[22px] leading-7 lg:text-[30px] lg:leading-9">
          {title}
        </h2>
        {kicker === null ? null : (
          <p className="font-hand text-xl leading-6 font-semibold text-hand lg:text-2xl">
            {kicker}
          </p>
        )}
      </div>
      <CardCarousel lists={lists} hasOccasion />
    </section>
  )
}
