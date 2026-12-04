import type { Metadata } from 'next'
import { BrowseCatalog } from '@/features/browse/components/browse-catalog'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('common.nav.browse'), description: t('browse.metadata.description') }
}

export default async function BrowsePage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <div className="pt-1.5 pb-8 lg:pt-7">
      <BrowseCatalog
        heading={
          <h1 className="text-[30px] leading-9 lg:text-4xl lg:leading-10">
            <span className="lg:hidden">{t('common.nav.browse')}</span>
            <span className="hidden lg:inline">{t('browse.catalog.title')}</span>
          </h1>
        }
      />
    </div>
  )
}
