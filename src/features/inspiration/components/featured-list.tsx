import Link from 'next/link'
import { AppLink } from '@/components/shared/app-link'
import { ChevronRightIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { CardCreator } from '@/features/inspiration/components/card-creator'
import { CreatorBlock } from '@/features/inspiration/components/creator-block'
import { InspirationCover } from '@/features/inspiration/components/inspiration-cover'
import { OccasionLabel } from '@/features/inspiration/components/occasion-label'
import { getOccasionSlug } from '@/features/inspiration/inspiration'
import type { InspirationList } from '@/features/inspiration/inspiration'
import { AppPaths, buildInspirationPath, buildInspirationStartPath } from '@/lib/app-paths'
import { localizePath } from '@/lib/i18n/localized-path'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

const COVER_SIZES = '(min-width: 1024px) 700px, 100vw'

interface FeaturedListProps {
  list: InspirationList
  isSignedIn: boolean
}

export async function FeaturedList({
  list,
  isSignedIn,
}: FeaturedListProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const occasionSlug = getOccasionSlug(list)
  const paper = getOccasionPaper(occasionSlug)
  const startPath = localizePath(buildInspirationStartPath(list.slug, list.id), list.language)
  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-raised shadow-card lg:min-h-90 lg:flex-row">
      <InspirationCover
        cover={list.cover}
        seed={list.id}
        occasionSlug={occasionSlug}
        sizes={COVER_SIZES}
        isPriority
        className="h-[170px] w-full lg:h-auto lg:w-[55%] lg:shrink-0"
      />
      <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-2.5 px-4 pt-3.5 pb-5 lg:gap-3.5 lg:p-10">
        <p className="rounded-pill bg-inverse px-3 py-1.5 text-xs font-bold text-on-inverse">
          {t('inspiration.hero.tag')}
        </p>
        <OccasionLabel occasion={list.occasionType} />
        <h2 className="max-w-full text-2xl leading-7 wrap-anywhere lg:text-[38px] lg:leading-10">
          <AppLink
            href={buildInspirationPath(list.slug)}
            prefetch={false}
            className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-[28px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
          >
            {list.title}
          </AppLink>
        </h2>
        {list.description === null ? null : (
          <p className="line-clamp-3 hidden text-base text-muted-foreground lg:[display:-webkit-box]">
            {list.description}
          </p>
        )}
        <p className="font-mono text-xs lg:text-sm">
          {t('inspiration.card.gift_count', { count: list.itemCount })}
        </p>
        {list.personalNote === null ? (
          <CardCreator creator={list.creator} paper={paper} />
        ) : (
          <CreatorBlock
            creator={list.creator}
            personalNote={list.personalNote}
            paper={paper}
            className="w-full"
          />
        )}
        <div className="relative z-20 hidden flex-wrap items-center gap-x-5 gap-y-3 pt-1.5 lg:flex">
          <Button asChild>
            <AppLink href={buildInspirationPath(list.slug)} prefetch={false}>
              {t('inspiration.hero.view')}
            </AppLink>
          </Button>
          <Link
            href={isSignedIn ? startPath : buildAuthPathKeepingReturn(AppPaths.SIGNUP, startPath)}
            className="inline-flex items-center gap-1 rounded-sm text-[15px] font-bold text-brand underline-offset-4 outline-none hover:underline focus-ring"
          >
            {t('inspiration.hero.start')}
            <ChevronRightIcon className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  )
}
