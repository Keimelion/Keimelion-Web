import { CardCarousel } from '@/features/inspiration/components/card-carousel'
import type { InspirationList } from '@/features/inspiration/inspiration'

const TITLE_ID = 'inspiration-related'

interface RelatedListsProps {
  title: string
  lists: readonly InspirationList[]
}

export function RelatedLists({ title, lists }: RelatedListsProps): React.JSX.Element | null {
  if (lists.length === 0) return null
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex min-w-0 flex-col gap-3.5 pt-10 lg:gap-[18px] lg:pt-14"
    >
      <h2 id={TITLE_ID} className="text-[26px] leading-[30px] lg:text-[32px] lg:leading-[38px]">
        {title}
      </h2>
      <CardCarousel lists={lists} />
    </section>
  )
}
