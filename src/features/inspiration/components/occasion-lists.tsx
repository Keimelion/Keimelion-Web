import { ExpandableList } from '@/features/inspiration/components/expandable-list'
import { InspirationCard } from '@/features/inspiration/components/inspiration-card'
import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import type { InspirationList, InspirationOccasion } from '@/features/inspiration/inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'

const TITLE_ID = 'occasion-lists'

interface OccasionListsProps {
  occasion: InspirationOccasion
  lists: readonly InspirationList[]
}

export async function OccasionLists({
  occasion,
  lists,
}: OccasionListsProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section aria-labelledby={TITLE_ID} className="flex min-w-0 flex-col gap-3 lg:gap-[18px]">
      <h2 id={TITLE_ID} className="text-[22px] leading-7 lg:text-[30px] lg:leading-9">
        {t('inspiration.occasion.lists_title', {
          ...toOccasionCopyValues(occasion),
          count: lists.length,
        })}
      </h2>
      <ExpandableList count={lists.length}>
        {lists.map((list, position) => (
          <InspirationCard
            key={list.id}
            list={list}
            hasOccasion={false}
            isPriority={position === 0}
          />
        ))}
      </ExpandableList>
    </section>
  )
}
