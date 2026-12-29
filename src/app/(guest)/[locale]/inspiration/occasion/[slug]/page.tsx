import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { fetchOccasionTypesOnServer } from '@/data-access/occasion-types/occasion-types.server-api'
import { fetchInspirationListsOnServer } from '@/data-access/public-lists/public-lists.server-api'
import { ClampSizes } from '@/features/inspiration/clamp-sizes'
import { ClampedText } from '@/features/inspiration/components/clamped-text'
import { GoodToKnow } from '@/features/inspiration/components/good-to-know'
import { InspirationEmptyState } from '@/features/inspiration/components/inspiration-empty-state'
import { InspirationStage } from '@/features/inspiration/components/inspiration-stage'
import { ListGrid } from '@/features/inspiration/components/list-grid'
import { OccasionFilter } from '@/features/inspiration/components/occasion-filter'
import { OccasionMeta } from '@/features/inspiration/components/occasion-meta'
import { OtherOccasions } from '@/features/inspiration/components/other-occasions'
import { RelatedLists } from '@/features/inspiration/components/related-lists'
import { StartBanner } from '@/features/inspiration/components/start-banner'
import { buildFrequentQuestions } from '@/features/inspiration/frequent-questions'
import {
  filterByLocale,
  filterByOccasion,
  findLocalesWithLists,
  groupByOccasion,
  pickSuggestedLists,
  sortByNewest,
  toOccasionCopyValues,
} from '@/features/inspiration/inspiration'
import { JsonLd } from '@/features/seo/components/json-ld'
import { buildListingMetadata } from '@/features/seo/listing-metadata'
import { buildFrequentQuestionsStructuredData } from '@/features/seo/structured-data'
import { buildInspirationOccasionPath } from '@/lib/app-paths'
import { requireLocale } from '@/lib/i18n/require-locale'
import type { LocaleParams } from '@/lib/i18n/require-locale'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface OccasionParams extends LocaleParams {
  slug: string
}

interface OccasionPageProps {
  params: Promise<OccasionParams>
}

export async function generateMetadata({ params }: OccasionPageProps): Promise<Metadata> {
  const { slug, ...localeParams } = await params
  const locale = requireLocale(localeParams)
  const [t, lists, occasionTypes] = await Promise.all([
    getServerTranslate(),
    fetchInspirationListsOnServer(),
    fetchOccasionTypesOnServer(),
  ])
  const occasion = occasionTypes.find((occasionType) => occasionType.slug === slug)
  if (occasion === undefined) return {}
  const copyValues = toOccasionCopyValues(occasion)
  return buildListingMetadata({
    path: buildInspirationOccasionPath(slug),
    locale,
    availableLocales: findLocalesWithLists(filterByOccasion(lists, slug)),
    title: t('inspiration.occasion.title', copyValues),
    description: t('inspiration.occasion.intro', copyValues),
  })
}

export default async function OccasionPage({
  params,
}: OccasionPageProps): Promise<React.JSX.Element> {
  const { slug, ...localeParams } = await params
  const locale = requireLocale(localeParams)
  const [t, allLists, occasionTypes, isSignedIn] = await Promise.all([
    getServerTranslate(),
    fetchInspirationListsOnServer(),
    fetchOccasionTypesOnServer(),
    hasServerSession(),
  ])
  const occasion = occasionTypes.find((occasionType) => occasionType.slug === slug)
  if (occasion === undefined) notFound()
  const copyValues = toOccasionCopyValues(occasion)
  const localeLists = sortByNewest(filterByLocale(allLists, locale))
  const lists = filterByOccasion(localeLists, slug)
  const otherOccasions = groupByOccasion(localeLists, occasionTypes)
    .map((group) => group.occasion)
    .filter((otherOccasion) => otherOccasion.slug !== slug)
  const questions = buildFrequentQuestions(occasion, t)
  return (
    <div className="flex min-w-0 flex-col">
      <JsonLd data={buildFrequentQuestionsStructuredData(questions)} />
      <InspirationStage
        occasionSlug={slug}
        occasionTypeId={occasion.id}
        isSignedIn={isSignedIn}
        kicker={t('inspiration.occasion.kicker', copyValues)}
        title={t('inspiration.occasion.title', copyValues)}
      >
        <ClampedText
          lines={ClampSizes.TWO_LINES}
          paragraphs={[
            t('inspiration.occasion.intro', copyValues),
            t('inspiration.occasion.intro_more'),
          ]}
          className="text-base leading-6 lg:text-[17px] lg:leading-[27px]"
          buttonClassName="text-hand-on-paper dark:text-hand-on-paper"
        />
        <OccasionMeta lists={lists} />
      </InspirationStage>
      <OccasionFilter occasionTypes={occasionTypes} currentSlug={slug} />
      <div className="flex min-w-0 flex-col gap-9 pt-6 pb-10 lg:gap-12 lg:pt-10 lg:pb-14">
        {lists.length === 0 ? (
          <>
            <InspirationEmptyState
              title={t('inspiration.empty.occasion_title', copyValues)}
              description={t('inspiration.empty.occasion_description')}
              occasionTypeId={occasion.id}
              isSignedIn={isSignedIn}
              hasIndexLink
            />
            <RelatedLists
              title={t('inspiration.empty.others_title')}
              kicker={null}
              lists={pickSuggestedLists(localeLists)}
            />
          </>
        ) : (
          <ListGrid
            title={t('inspiration.occasion.lists_title', { ...copyValues, count: lists.length })}
            lists={lists}
            hasOccasion={false}
            hasPriorityCover
          />
        )}
        <GoodToKnow questions={questions} />
        <OtherOccasions occasions={otherOccasions} />
      </div>
      <StartBanner
        title={t('inspiration.occasion.cta_title', copyValues)}
        occasionTypeId={occasion.id}
        isSignedIn={isSignedIn}
      />
    </div>
  )
}
