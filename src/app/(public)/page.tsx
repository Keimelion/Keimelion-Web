import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { HomeHero } from '@/features/home/components/home-hero'
import { InspirationSection } from '@/features/home/components/inspiration-section'
import { PopularGifts } from '@/features/home/components/popular-gifts'
import { SignedInHome } from '@/features/home/components/signed-in-home'
import { loadHomeInspiration } from '@/features/home/load-home-inspiration'

export default async function HomePage(): Promise<React.JSX.Element> {
  const [isSignedIn, inspiration] = await Promise.all([hasServerSession(), loadHomeInspiration()])
  return (
    <div className="flex flex-col gap-8 pt-1 pb-8 lg:gap-10 lg:pt-6">
      {isSignedIn ? <SignedInHome /> : <HomeHero />}
      <InspirationSection inspiration={inspiration} isSignedIn={isSignedIn} />
      <PopularGifts />
    </div>
  )
}
