import { InspirationCard } from '@/features/inspiration/components/inspiration-card'
import type { InspirationList } from '@/features/inspiration/inspiration'

interface CardCarouselProps {
  lists: readonly InspirationList[]
}

export function CardCarousel({ lists }: CardCarouselProps): React.JSX.Element {
  return (
    <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-6 lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-5 min-[82rem]:grid-cols-4 lg:overflow-visible lg:p-0">
      {lists.map((list) => (
        <InspirationCard
          isInCarousel
          key={list.id}
          list={list}
          hasOccasion={false}
          className="w-[250px] shrink-0 snap-start lg:w-auto"
        />
      ))}
    </ul>
  )
}
