import type { Metadata } from 'next'
import { BrowseCatalog } from '@/features/browse/components/browse-catalog'
import { buildLocalizedAlternates } from '@/features/seo/alternates'
import { buildShareMetadata } from '@/features/seo/share-metadata'
import { AppPaths } from '@/lib/app-paths'
import { requireLocale } from '@/lib/i18n/require-locale'
import type { LocaleParams } from '@/lib/i18n/require-locale'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface BrowsePageProps {
  params: Promise<LocaleParams>
}

export async function generateMetadata({ params }: BrowsePageProps): Promise<Metadata> {
  const locale = requireLocale(await params)
  const t = await getServerTranslate()
  const title = t('common.nav.browse')
  const description = t('browse.metadata.description')
  return {
    title,
    description,
    alternates: buildLocalizedAlternates(AppPaths.BROWSE, locale),
    openGraph: buildShareMetadata({ path: AppPaths.BROWSE, locale, title, description }),
  }
}

export default async function BrowsePage({ params }: BrowsePageProps): Promise<React.JSX.Element> {
  requireLocale(await params)
  return (
    <div className="pb-8 xl:px-12">
      <BrowseCatalog />
    </div>
  )
}
