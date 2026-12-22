import { CardCarousel } from '@/features/inspiration/components/card-carousel'
import { TextLink } from '@/features/inspiration/components/text-link'
import type { InspirationList } from '@/features/inspiration/inspiration'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

const TITLE_ID = 'latest-inspirations'

interface LatestInspirationsProps {
  lists: readonly InspirationList[]
}

export async function LatestInspirations({
  lists,
}: LatestInspirationsProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  if (lists.length === 0) return null
  return (
    <section aria-labelledby={TITLE_ID} className="flex min-w-0 flex-col gap-3 lg:gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id={TITLE_ID} className="text-[22px] leading-7 lg:text-[26px] lg:leading-8">
          {t('inspiration.latest.title')}
        </h2>
        <TextLink href={AppPaths.INSPIRATION}>{t('inspiration.latest.see_all')}</TextLink>
      </div>
      <CardCarousel lists={lists} hasOccasion />
    </section>
  )
}
