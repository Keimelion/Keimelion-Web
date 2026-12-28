import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { buildBreadcrumbLinks } from '@/features/inspiration/breadcrumb-links'
import { InspirationHero } from '@/features/inspiration/components/inspiration-hero'
import { InspirationListView } from '@/features/inspiration/components/inspiration-list-view'
import { RelatedLists } from '@/features/inspiration/components/related-lists'
import { StartBanner } from '@/features/inspiration/components/start-banner'
import { filterByLocale, pickRelatedLists } from '@/features/inspiration/inspiration'
import { loadInspirationListsOrNone } from '@/features/inspiration/load-inspiration'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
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
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''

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
  const breadcrumbLinks = buildBreadcrumbLinks({ occasion, t })
  return (
    <div className="flex min-w-0 flex-col">
      <JsonLd
        data={buildInspirationStructuredData({
          origin: WEB_APP_URL,
          locale,
          breadcrumbLinks,
          list,
        })}
      />
      <InspirationHero
        title={list.title}
        occasionSlug={occasionSlug}
        breadcrumbLinks={breadcrumbLinks}
      />
      <div className="flex min-w-0 flex-col pb-8 lg:pb-14 xl:px-12">
        <InspirationListView
          list={list}
          occasion={occasion}
          summary={t('inspiration.list.summary', {
            count: list.items.length,
            date: list.updatedAt.getTime(),
          })}
          relatedLists={
            <RelatedLists title={t('inspiration.related.title')} lists={relatedLists} />
          }
        />
      </div>
      {isSignedIn ? null : (
        <div className="xl:px-12">
          <StartBanner
            title={t('inspiration.cta.title')}
            occasionTypeId={list.occasionTypeId}
            isSignedIn={false}
          />
        </div>
      )}
    </div>
  )
}
