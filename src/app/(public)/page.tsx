import { HomeHero } from '@/features/home/components/home-hero'
import { InspirationSection } from '@/features/home/components/inspiration-section'
import { PopularGifts } from '@/features/home/components/popular-gifts'
import { loadHomeInspiration } from '@/features/home/load-home-inspiration'

export default async function HomePage(): Promise<React.JSX.Element> {
  const inspiration = await loadHomeInspiration()
  return (
    <div className="flex flex-col gap-8 pt-1 pb-8 lg:gap-10 lg:pt-6">
      <HomeHero />
      <InspirationSection inspiration={inspiration} isSignedIn={false} action={null} />
      <PopularGifts />
    </div>
  )
}
