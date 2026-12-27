import type { Metadata } from 'next'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { fetchOccasionTypesOnServer } from '@/data-access/occasion-types/occasion-types.server-api'
import { fetchInspirationListsOnServer } from '@/data-access/public-lists/public-lists.server-api'
import { FeaturedList } from '@/features/inspiration/components/featured-list'
import { InspirationEmptyState } from '@/features/inspiration/components/inspiration-empty-state'
import { InspirationStage } from '@/features/inspiration/components/inspiration-stage'
import { ListGrid } from '@/features/inspiration/components/list-grid'
import { OccasionFilter } from '@/features/inspiration/components/occasion-filter'
import { StartBanner } from '@/features/inspiration/components/start-banner'
import {
  filterByLocale,
  findLocalesWithLists,
  sortByNewest,
} from '@/features/inspiration/inspiration'
import { buildListingMetadata } from '@/features/seo/listing-metadata'
import { AppPaths } from '@/lib/app-paths'
import { requireLocale } from '@/lib/i18n/require-locale'
import type { LocaleParams } from '@/lib/i18n/require-locale'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface InspirationIndexPageProps {
  params: Promise<LocaleParams>
}

export async function generateMetadata({ params }: InspirationIndexPageProps): Promise<Metadata> {
  const locale = requireLocale(await params)
  const [t, lists] = await Promise.all([getServerTranslate(), fetchInspirationListsOnServer()])
  return buildListingMetadata({
    path: AppPaths.INSPIRATION,
    locale,
    availableLocales: findLocalesWithLists(lists),
    title: t('inspiration.metadata.title'),
    description: t('inspiration.metadata.index_description'),
  })
}

export default async function InspirationIndexPage({
  params,
}: InspirationIndexPageProps): Promise<React.JSX.Element> {
  const locale = requireLocale(await params)
  const [t, allLists, occasionTypes, isSignedIn] = await Promise.all([
    getServerTranslate(),
    fetchInspirationListsOnServer(),
    fetchOccasionTypesOnServer(),
    hasServerSession(),
  ])
  const [newestList, ...otherLists] = sortByNewest(filterByLocale(allLists, locale))
  return (
    <div className="flex min-w-0 flex-col">
      <InspirationStage
        occasionSlug={null}
        occasionTypeId={null}
        isSignedIn={isSignedIn}
        kicker={t('inspiration.index.kicker')}
        title={t('inspiration.index.title')}
      >
        <p className="text-[15px] leading-[22px] lg:text-lg lg:leading-7">
          {t('inspiration.index.intro')}
        </p>
      </InspirationStage>
      <OccasionFilter occasionTypes={occasionTypes} currentSlug={null} />
      <div className="flex min-w-0 flex-col gap-7 pt-6 pb-10 lg:gap-12 lg:pt-10 lg:pb-14">
        {newestList === undefined ? (
          <InspirationEmptyState
            title={t('inspiration.empty.index_title')}
            description={t('inspiration.empty.index_description')}
            occasionTypeId={null}
            isSignedIn={isSignedIn}
            hasIndexLink={false}
          />
        ) : (
          <FeaturedList list={newestList} isSignedIn={isSignedIn} />
        )}
        <ListGrid
          title={t('inspiration.index.more_lists')}
          lists={otherLists}
          hasOccasion
          hasPriorityCover={false}
        />
      </div>
      <StartBanner
        title={t('inspiration.cta.title')}
        occasionTypeId={null}
        isSignedIn={isSignedIn}
      />
    </div>
  )
}
