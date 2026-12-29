import type { Metadata } from 'next'
import { HomeAddGifts } from '@/features/home/components/home-add-gifts'
import { HomeFree } from '@/features/home/components/home-free'
import { HomeHero } from '@/features/home/components/home-hero'
import { HomeInvite } from '@/features/home/components/home-invite'
import { HomeMoments } from '@/features/home/components/home-moments'
import { HomeShareLink } from '@/features/home/components/home-share-link'
import { HomeShelf } from '@/features/home/components/home-shelf'
import { buildLocalizedAlternates } from '@/features/seo/alternates'
import { JsonLd } from '@/features/seo/components/json-ld'
import { buildHomeStructuredData } from '@/features/seo/structured-data'
import { buildShareMetadata } from '@/features/seo/share-metadata'
import { AppPaths } from '@/lib/app-paths'
import { requireLocale } from '@/lib/i18n/require-locale'
import type { LocaleParams } from '@/lib/i18n/require-locale'
import { getServerTranslate } from '@/lib/i18n/server-translate'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''

interface HomePageProps {
  params: Promise<LocaleParams>
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const locale = requireLocale(await params)
  const t = await getServerTranslate()
  const title = t('home.metadata.title')
  const description = t('home.metadata.description')
  return {
    title: { absolute: title },
    description,
    alternates: buildLocalizedAlternates(AppPaths.HOME, locale),
    openGraph: buildShareMetadata({ path: AppPaths.HOME, locale, title, description }),
  }
}

export default async function HomePage({ params }: HomePageProps): Promise<React.JSX.Element> {
  const locale = requireLocale(await params)
  const t = await getServerTranslate()
  return (
    <>
      <JsonLd
        data={buildHomeStructuredData({
          origin: WEB_APP_URL,
          locale,
          appName: t('common.app_name'),
          description: t('home.metadata.description'),
        })}
      />
      <HomeHero />
      <HomeMoments />
      <HomeInvite />
      <HomeAddGifts />
      <HomeShareLink />
      <HomeShelf />
      <HomeFree />
    </>
  )
}
