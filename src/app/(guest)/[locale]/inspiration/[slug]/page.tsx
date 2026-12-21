import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExampleListView } from '@/features/examples/components/example-list-view'
import { loadOtherExamples } from '@/features/examples/load-other-examples'
import { MobileAffiliateNote } from '@/features/public-list/components/mobile-affiliate-note'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
import { hasShopLinks } from '@/features/public-list/public-list'
import { JsonLd } from '@/features/seo/components/json-ld'
import { buildInspirationStructuredData } from '@/features/seo/structured-data'
import { buildExamplePath } from '@/lib/app-paths'
import { localizePath } from '@/lib/i18n/localized-path'
import { requireLocale } from '@/lib/i18n/require-locale'
import type { LocaleParams } from '@/lib/i18n/require-locale'
import { getServerTranslate } from '@/lib/i18n/server-translate'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''

interface InspirationParams extends LocaleParams {
  slug: string
}

interface InspirationPageProps {
  params: Promise<InspirationParams>
}

export async function generateMetadata({ params }: InspirationPageProps): Promise<Metadata> {
  const { slug, ...localeParams } = await params
  const locale = requireLocale(localeParams)
  const page = await loadPublicListPage(slug).catch(() => null)
  if (page?.list.isInspiration !== true) return {}
  const t = await getServerTranslate()
  const description = page.list.description ?? t('examples.metadata.description')
  return {
    title: page.list.title,
    description,
    openGraph: {
      type: 'website',
      url: localizePath(buildExamplePath(slug), locale),
      title: page.list.title,
      description,
    },
  }
}

export default async function InspirationPage({
  params,
}: InspirationPageProps): Promise<React.JSX.Element> {
  const { slug, ...localeParams } = await params
  const locale = requireLocale(localeParams)
  const [page, otherExamples, t] = await Promise.all([
    loadPublicListPage(slug),
    loadOtherExamples(slug),
    getServerTranslate(),
  ])
  if (page?.list.isInspiration !== true) notFound()
  return (
    <>
      <JsonLd
        data={buildInspirationStructuredData({
          origin: WEB_APP_URL,
          locale,
          homeLabel: t('common.nav.home'),
          list: page.list,
        })}
      />
      <ExampleListView list={page.list} occasion={page.occasion} otherExamples={otherExamples} />
      {hasShopLinks(page.list.items) ? <MobileAffiliateNote /> : null}
    </>
  )
}
