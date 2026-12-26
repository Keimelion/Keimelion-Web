import {
  BikeIcon,
  BookIcon,
  CakeIcon,
  CameraIcon,
  CandleIcon,
  CasseroleIcon,
  GiftIcon,
  GlobeIcon,
  HeadphonesIcon,
  HeartIcon,
  LampIcon,
  PlantIcon,
  PlateIcon,
  RingsIcon,
  StrollerIcon,
  TeacupIcon,
  TeddyBearIcon,
} from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { hashSeed } from '@/lib/hash-seed'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

type CoverIcon = React.ComponentType<LineIconProps>

const COVER_ICONS: Readonly<Record<OccasionPaper, readonly CoverIcon[]>> = {
  [OccasionPapers.SKY]: [PlateIcon, TeacupIcon, PlantIcon, LampIcon, CasseroleIcon],
  [OccasionPapers.ROSE]: [StrollerIcon, BookIcon, TeddyBearIcon, LampIcon, HeartIcon],
  [OccasionPapers.LILAC]: [RingsIcon, PlateIcon, CameraIcon, CandleIcon, GlobeIcon],
  [OccasionPapers.MUSTARD]: [CakeIcon, HeadphonesIcon, BookIcon, BikeIcon, CandleIcon],
  [OccasionPapers.MINT]: [GiftIcon, GlobeIcon, PlantIcon, CameraIcon, HeartIcon],
}

export function pickCoverIcons(seed: string, paper: OccasionPaper, count: number): CoverIcon[] {
  const icons = COVER_ICONS[paper]
  const start = hashSeed(seed) % icons.length
  return [...icons.slice(start), ...icons.slice(0, start)].slice(0, count)
}
