import type { Metadata } from 'next'
import { BrowseCatalog } from '@/features/browse/components/browse-catalog'
import { buildLocalizedAlternates } from '@/features/seo/alternates'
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
  return {
    title: t('common.nav.browse'),
    description: t('browse.metadata.description'),
    alternates: buildLocalizedAlternates(AppPaths.BROWSE, locale),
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
