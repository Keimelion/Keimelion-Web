import { HomeAddGifts } from '@/features/home/components/home-add-gifts'
import { HomeFree } from '@/features/home/components/home-free'
import { HomeHero } from '@/features/home/components/home-hero'
import { HomeInvite } from '@/features/home/components/home-invite'
import { HomeMoments } from '@/features/home/components/home-moments'
import { HomeShareLink } from '@/features/home/components/home-share-link'
import { HomeShelf } from '@/features/home/components/home-shelf'

export default function HomePage(): React.JSX.Element {
  return (
    <>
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
