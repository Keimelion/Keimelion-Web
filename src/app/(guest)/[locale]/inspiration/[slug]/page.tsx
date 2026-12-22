import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { buildBreadcrumbLinks } from '@/features/inspiration/breadcrumb-links'
import { ClampSizes } from '@/features/inspiration/clamp-sizes'
import { Breadcrumb } from '@/features/inspiration/components/breadcrumb'
import { ClampedText } from '@/features/inspiration/components/clamped-text'
import { CreatorBlock } from '@/features/inspiration/components/creator-block'
import { InspirationCover } from '@/features/inspiration/components/inspiration-cover'
import { InspirationHeader } from '@/features/inspiration/components/inspiration-header'
import { InspirationListView } from '@/features/inspiration/components/inspiration-list-view'
import { RelatedLists } from '@/features/inspiration/components/related-lists'
import { StartBanner } from '@/features/inspiration/components/start-banner'
import {
  filterByLocale,
  filterByOccasion,
  pickRelatedLists,
  splitParagraphs,
  toOccasionCopyValues,
} from '@/features/inspiration/inspiration'
import { loadInspirationListsOrNone } from '@/features/inspiration/load-inspiration'
import { MobileAffiliateNote } from '@/features/public-list/components/mobile-affiliate-note'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
import { hasShopLinks } from '@/features/public-list/public-list'
import { buildSingleLanguageAlternates } from '@/features/seo/alternates'
import { JsonLd } from '@/features/seo/components/json-ld'
import { buildInspirationStructuredData } from '@/features/seo/structured-data'
import { appendSearch, toSearch } from '@/lib/append-search'
import type { PageSearchParams } from '@/lib/append-search'
import { buildInspirationPath } from '@/lib/app-paths'
import { localizePath } from '@/lib/i18n/localized-path'
import { requireLocale } from '@/lib/i18n/require-locale'
import type { LocaleParams } from '@/lib/i18n/require-locale'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper, OccasionSlugs } from '@/lib/occasions/occasion-paper'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''
const COVER_SIZES = '(min-width: 1024px) 560px, 100vw'

interface InspirationParams extends LocaleParams {
  slug: string
}

interface InspirationPageProps {
  params: Promise<InspirationParams>
  searchParams: Promise<PageSearchParams>
}

export async function generateMetadata({ params }: InspirationPageProps): Promise<Metadata> {
  const { slug, ...localeParams } = await params
  const locale = requireLocale(localeParams)
  const page = await loadPublicListPage(slug).catch(() => null)
  if (page?.list.isInspiration !== true) return {}
  const t = await getServerTranslate()
  const listPath = buildInspirationPath(slug)
  const language = page.list.language ?? locale
  const description = page.list.description ?? t('inspiration.metadata.description')
  return {
    title: page.list.title,
    description,
    alternates: buildSingleLanguageAlternates(listPath, language),
    openGraph: {
      type: 'website',
      url: localizePath(listPath, language),
      title: page.list.title,
      description,
    },
  }
}

export default async function InspirationPage({
  params,
  searchParams,
}: InspirationPageProps): Promise<React.JSX.Element> {
  const { slug, ...localeParams } = await params
  const locale = requireLocale(localeParams)
  const page = await loadPublicListPage(slug)
  if (page?.list.isInspiration !== true) notFound()
  const { list, occasion } = page
  if (list.language !== null && list.language !== locale) {
    const listPath = localizePath(buildInspirationPath(slug), list.language)
    permanentRedirect(appendSearch(listPath, toSearch(await searchParams)))
  }
  const [t, allLists, isSignedIn] = await Promise.all([
    getServerTranslate(),
    loadInspirationListsOrNone(),
    hasServerSession(),
  ])
  const lists = filterByLocale(allLists, locale)
  const occasionSlug = occasion?.slug ?? OccasionSlugs.OTHER
  const relatedLists = pickRelatedLists({ lists, slug, occasionSlug })
  const paragraphs = splitParagraphs(list.description)
  return (
    <div className="flex min-w-0 flex-col gap-4 pt-1 lg:gap-7 lg:pt-6 xl:px-12">
      <JsonLd
        data={buildInspirationStructuredData({
          origin: WEB_APP_URL,
          locale,
          breadcrumbLinks: buildBreadcrumbLinks({ occasion, isSignedIn: false, t }),
          list,
        })}
      />
      <Breadcrumb
        links={buildBreadcrumbLinks({ occasion, isSignedIn, t })}
        currentLabel={list.title}
      />
      <InspirationListView
        list={list}
        occasion={occasion}
        cover={
          <InspirationCover
            cover={lists.find((summary) => summary.slug === slug)?.cover ?? null}
            seed={list.id}
            occasionSlug={occasionSlug}
            sizes={COVER_SIZES}
            isPriority
            className="h-[150px] w-full rounded-[24px] md:h-64 lg:h-full lg:min-h-95 lg:rounded-[28px]"
          />
        }
        heading={<InspirationHeader list={list} occasion={occasion} />}
        description={
          paragraphs.length === 0 && list.personalNote === null ? null : (
            <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
              {paragraphs.length === 0 ? null : (
                <ClampedText
                  lines={ClampSizes.THREE_LINES}
                  paragraphs={paragraphs}
                  className="text-base leading-6 lg:text-lg lg:leading-[29px]"
                />
              )}
              {list.personalNote === null ? null : (
                <CreatorBlock
                  creator={list.creator}
                  personalNote={list.personalNote}
                  paper={getOccasionPaper(occasionSlug)}
                />
              )}
            </div>
          )
        }
      />
      {hasShopLinks(list.items) ? <MobileAffiliateNote /> : null}
      <div className="flex min-w-0 flex-col pt-3 lg:pt-5">
        <RelatedLists
          title={t('inspiration.related.title')}
          kicker={
            occasion === null || filterByOccasion(relatedLists, occasionSlug).length === 0
              ? null
              : t('inspiration.related.kicker', toOccasionCopyValues(occasion))
          }
          lists={relatedLists}
        />
        <StartBanner
          title={t('inspiration.cta.title')}
          occasionTypeId={list.occasionTypeId}
          isSignedIn={isSignedIn}
        />
      </div>
    </div>
  )
}
