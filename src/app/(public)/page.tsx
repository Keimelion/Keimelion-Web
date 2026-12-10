import { HomeHero } from '@/features/home/components/home-hero'
import { InspirationSection } from '@/features/home/components/inspiration-section'
import { PopularGifts } from '@/features/home/components/popular-gifts'
import { loadHomeInspiration } from '@/features/home/load-home-inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export default async function HomePage(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const inspiration = await loadHomeInspiration()
  return (
    <div className="flex flex-col gap-8 pt-1 pb-8 lg:gap-10 lg:pt-6">
      <HomeHero />
      <InspirationSection
        inspiration={inspiration}
        isSignedIn={false}
        title={t('home.inspiration.title')}
        kicker={t('home.inspiration.kicker')}
        action={null}
      />
      <PopularGifts />
    </div>
  )
}
