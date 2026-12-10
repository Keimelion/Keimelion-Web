import type { Metadata } from 'next'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { BrowseCatalog } from '@/features/browse/components/browse-catalog'
import { InspirationSection } from '@/features/home/components/inspiration-section'
import { loadHomeInspiration } from '@/features/home/load-home-inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('common.nav.browse'), description: t('browse.metadata.description') }
}

export default async function BrowsePage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const [inspiration, isSignedIn] = await Promise.all([loadHomeInspiration(), hasServerSession()])
  return (
    <div className="pt-1.5 pb-8 lg:pt-7">
      <BrowseCatalog
        heading={
          <hgroup className="flex flex-col gap-0.5">
            <p className="font-hand text-xl leading-6 font-semibold text-hand">
              {t('browse.catalog.kicker')}
            </p>
            <h1 className="text-[30px] leading-9 lg:text-4xl lg:leading-10">
              {t('common.nav.browse')}
            </h1>
          </hgroup>
        }
        examples={
          <InspirationSection
            inspiration={inspiration}
            isSignedIn={isSignedIn}
            title={t('browse.examples.title')}
            kicker={null}
            action={null}
          />
        }
      />
    </div>
  )
}
