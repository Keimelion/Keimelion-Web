import { AppLink } from '@/components/shared/app-link'
import { CardCreator } from '@/features/inspiration/components/card-creator'
import { InspirationCover } from '@/features/inspiration/components/inspiration-cover'
import { OccasionLabel } from '@/features/inspiration/components/occasion-label'
import { getOccasionSlug } from '@/features/inspiration/inspiration'
import type { InspirationList } from '@/features/inspiration/inspiration'
import { buildInspirationPath } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const COVER_SIZES = '(min-width: 1024px) 400px, 100vw'
const CAROUSEL_COVER_SIZES = '(min-width: 1312px) 300px, (min-width: 1024px) 460px, 250px'

interface InspirationCardProps {
  list: InspirationList
  hasOccasion: boolean
  isInCarousel?: boolean
  isPriority?: boolean
  className?: string | undefined
}

export async function InspirationCard({
  list,
  hasOccasion,
  isInCarousel = false,
  isPriority = false,
  className,
}: InspirationCardProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const occasionSlug = getOccasionSlug(list)
  const creatorName = list.creator?.username ?? null
  return (
    <li
      className={cn(
        'relative flex min-w-0 flex-col gap-3 rounded-card bg-raised p-2 pb-4 shadow-card transition-[translate,box-shadow] duration-200 ease-soft-out hover:-translate-y-1 hover:shadow-float',
        className,
      )}
    >
      <InspirationCover
        cover={list.cover}
        seed={list.id}
        occasionSlug={occasionSlug}
        sizes={isInCarousel ? CAROUSEL_COVER_SIZES : COVER_SIZES}
        isPriority={isPriority}
        className="h-32 w-full rounded-thumb lg:h-40"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-1.5">
        {hasOccasion ? <OccasionLabel occasion={list.occasionType} /> : null}
        <h3 className="text-xl leading-6">
          <AppLink
            href={buildInspirationPath(list.slug)}
            prefetch={false}
            className="wrap-anywhere outline-none after:absolute after:inset-0 after:z-10 after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
          >
            {list.title}
          </AppLink>
        </h3>
        {isInCarousel ? (
          <p className="text-sm text-muted-foreground">
            {creatorName === null
              ? t('inspiration.card.gift_count', { count: list.itemCount })
              : t('inspiration.card.gift_count_by', { count: list.itemCount, name: creatorName })}
          </p>
        ) : (
          <>
            <p className="font-mono text-xs text-muted-foreground">
              {t('inspiration.card.gift_count', { count: list.itemCount })}
            </p>
            <CardCreator creator={list.creator} paper={getOccasionPaper(occasionSlug)} />
          </>
        )}
      </div>
    </li>
  )
}
