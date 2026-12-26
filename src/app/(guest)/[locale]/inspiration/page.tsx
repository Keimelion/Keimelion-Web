import type { Metadata } from 'next'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { fetchOccasionTypesOnServer } from '@/data-access/occasion-types/occasion-types.server-api'
import { fetchInspirationListsOnServer } from '@/data-access/public-lists/public-lists.server-api'
import { FeaturedList } from '@/features/inspiration/components/featured-list'
import { IndexHeader } from '@/features/inspiration/components/index-header'
import { InspirationEmptyState } from '@/features/inspiration/components/inspiration-empty-state'
import { OccasionGroupSection } from '@/features/inspiration/components/occasion-group-section'
import { OccasionPills } from '@/features/inspiration/components/occasion-pills'
import { StartBanner } from '@/features/inspiration/components/start-banner'
import {
  filterByLocale,
  findLocalesWithLists,
  groupByOccasion,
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
  const lists = filterByLocale(allLists, locale)
  const newestList = lists[0]
  return (
    <div className="flex min-w-0 flex-col gap-3 xl:px-12">
      <IndexHeader isSignedIn={isSignedIn} />
      <OccasionPills occasionTypes={occasionTypes} currentSlug={null} />
      <div className="flex min-w-0 flex-col gap-7 pt-1 pb-10 lg:gap-12 lg:pb-14">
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
        {groupByOccasion(lists, occasionTypes).map((group) => (
          <OccasionGroupSection key={group.occasion.slug} group={group} />
        ))}
      </div>
      <StartBanner
        title={t('inspiration.cta.title')}
        occasionTypeId={null}
        isSignedIn={isSignedIn}
      />
    </div>
  )
}
