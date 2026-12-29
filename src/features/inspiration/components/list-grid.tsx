import { ExpandableList } from '@/features/inspiration/components/expandable-list'
import { InspirationCard } from '@/features/inspiration/components/inspiration-card'
import type { InspirationList } from '@/features/inspiration/inspiration'

const TITLE_ID = 'inspiration-lists'

interface ListGridProps {
  title: string
  lists: readonly InspirationList[]
  hasOccasion: boolean
  hasPriorityCover: boolean
}

export function ListGrid({
  title,
  lists,
  hasOccasion,
  hasPriorityCover,
}: ListGridProps): React.JSX.Element | null {
  if (lists.length === 0) return null
  return (
    <section aria-labelledby={TITLE_ID} className="flex min-w-0 flex-col gap-3 lg:gap-[18px]">
      <h2 id={TITLE_ID} className="text-[22px] leading-7 lg:text-[30px] lg:leading-9">
        {title}
      </h2>
      <ExpandableList count={lists.length}>
        {lists.map((list, position) => (
          <InspirationCard
            key={list.id}
            list={list}
            hasOccasion={hasOccasion}
            isPriority={hasPriorityCover && position === 0}
          />
        ))}
      </ExpandableList>
    </section>
  )
}
