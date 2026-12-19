import { HomeFree } from '@/features/home/components/home-free'
import { HomeHero } from '@/features/home/components/home-hero'
import { HomeMoments } from '@/features/home/components/home-moments'
import { HomeShare } from '@/features/home/components/home-share'
import { HomeShelf } from '@/features/home/components/home-shelf'

export default function HomePage(): React.JSX.Element {
  return (
    <>
      <HomeHero />
      <HomeMoments />
      <HomeShelf />
      <HomeShare />
      <HomeFree />
    </>
  )
}
