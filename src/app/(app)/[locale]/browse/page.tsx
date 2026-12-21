import type { Metadata } from 'next'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { BrowseCatalog } from '@/features/browse/components/browse-catalog'
import {
  InspirationLayouts,
  InspirationSection,
} from '@/features/home/components/inspiration-section'
import { loadHomeInspiration } from '@/features/home/load-home-inspiration'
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
  const t = await getServerTranslate()
  const [inspiration, isSignedIn] = await Promise.all([loadHomeInspiration(), hasServerSession()])
  return (
    <div className="pt-1.5 pb-8 lg:pt-8 xl:px-12">
      <BrowseCatalog
        heading={
          <hgroup className="flex flex-col">
            <p className="font-hand text-[22px] leading-[22px] font-semibold text-hand lg:text-[26px] lg:leading-[26px]">
              {t('browse.catalog.kicker')}
            </p>
            <h1 className="text-[32px] leading-9 lg:text-[44px] lg:leading-[48px]">
              {t('common.nav.browse')}
            </h1>
          </hgroup>
        }
        examples={
          <InspirationSection
            inspiration={inspiration}
            isSignedIn={isSignedIn}
            layout={InspirationLayouts.STARTERS}
            title={t('browse.examples.title')}
            kicker={null}
            action={null}
          />
        }
      />
    </div>
  )
}
