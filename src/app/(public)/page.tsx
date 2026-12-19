import { HomeFree } from '@/features/home/components/home-free'
import { HomeHero } from '@/features/home/components/home-hero'
import { HomeMoments } from '@/features/home/components/home-moments'
import { HomeShelf } from '@/features/home/components/home-shelf'

export default function HomePage(): React.JSX.Element {
  return (
    <>
      <HomeHero />
      <HomeMoments />
      <HomeShelf />
      <HomeFree />
    </>
  )
}
