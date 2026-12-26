import { InspirationCard } from '@/features/inspiration/components/inspiration-card'
import type { InspirationList } from '@/features/inspiration/inspiration'

interface CardCarouselProps {
  lists: readonly InspirationList[]
  hasOccasion: boolean
}

export function CardCarousel({ lists, hasOccasion }: CardCarouselProps): React.JSX.Element {
  return (
    <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-[18px] lg:overflow-visible lg:p-0">
      {lists.map((list) => (
        <InspirationCard
          isInCarousel
          key={list.id}
          list={list}
          hasOccasion={hasOccasion}
          className="w-[230px] shrink-0 snap-start lg:w-auto"
        />
      ))}
    </ul>
  )
}
