import type { Metadata } from 'next'
import { LegalScreen } from '@/features/legal/components/legal-screen'
import { buildLocalizedAlternates } from '@/features/seo/alternates'
import { buildShareMetadata } from '@/features/seo/share-metadata'
import { AppPaths } from '@/lib/app-paths'
import { requireLocale } from '@/lib/i18n/require-locale'
import type { LocaleParams } from '@/lib/i18n/require-locale'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface LegalPageProps {
  params: Promise<LocaleParams>
}

export async function generateMetadata({ params }: LegalPageProps): Promise<Metadata> {
  const locale = requireLocale(await params)
  const t = await getServerTranslate()
  const title = t('legal.title')
  const description = t('legal.description')
  return {
    title,
    description,
    alternates: buildLocalizedAlternates(AppPaths.LEGAL, locale),
    openGraph: buildShareMetadata({ path: AppPaths.LEGAL, locale, title, description }),
  }
}

export default async function LegalIndexPage({
  params,
}: LegalPageProps): Promise<React.JSX.Element> {
  requireLocale(await params)
  return <LegalScreen />
}
