import { MainObjects, RareObjects, SmallObjects, TallObjects } from '../round/gift-object-names'
import type { GiftObjectName } from '../round/gift-object-names'
import { BabyBottle } from './baby-bottle'
import { BabyRattle } from './baby-rattle'
import { Backpack } from './backpack'
import { Ball } from './ball/ball'
import { Balloons } from './balloons'
import { Books } from './books/books'
import { Cake } from './cake'
import { Camera } from './camera'
import { Chameleon } from './chameleon'
import { Champagne } from './champagne'
import { Compass } from './compass'
import { CuckooClock } from './cuckoo-clock'
import type { GiftObjectProps } from './gift-object-props'
import { Giraffe } from './giraffe'
import { Globe } from './globe'
import { HouseKeys } from './house-keys'
import { JackInTheBox } from './jack-in-the-box'
import { Lamp } from './lamp'
import { Letter } from './letter'
import { Lovebirds } from './lovebirds'
import { PartyPopper } from './party-popper'
import { Pinwheel } from './pinwheel'
import { Plant } from './plant'
import { Rabbit } from './rabbit'
import { RingBox } from './ring-box'
import { Robot } from './robot'
import { RollingSkate } from './rolling-skate'
import { Rug } from './rug'
import { SimmeringPot } from './simmering-pot'
import { TeddyBear } from './teddy-bear'
import { Toaster } from './toaster'
import { Ukulele } from './ukulele'
import { Vase } from './vase'
import { ZappingTv } from './zapping-tv'

type GiftObjectDrawing = (props: GiftObjectProps) => React.JSX.Element

// Every object is drawn around the middle of the box opening: y = 0 is the rim, what is below is hidden.
export const GIFT_OBJECTS: Readonly<Record<GiftObjectName, GiftObjectDrawing>> = {
  [TallObjects.LAMP]: Lamp,
  [TallObjects.BALLOONS]: Balloons,
  [TallObjects.UKULELE]: Ukulele,
  [TallObjects.PINWHEEL]: Pinwheel,
  [TallObjects.VASE]: Vase,
  [TallObjects.CHAMPAGNE]: Champagne,
  [TallObjects.GIRAFFE]: Giraffe,
  [TallObjects.CUCKOO_CLOCK]: CuckooClock,
  [TallObjects.RUG]: Rug,
  [MainObjects.TEDDY_BEAR]: TeddyBear,
  [MainObjects.RABBIT]: Rabbit,
  [MainObjects.ROBOT]: Robot,
  [MainObjects.CAKE]: Cake,
  [MainObjects.COOKING_POT]: SimmeringPot,
  [MainObjects.RETRO_TV]: ZappingTv,
  [MainObjects.BACKPACK]: Backpack,
  [MainObjects.JACK_IN_THE_BOX]: JackInTheBox,
  [MainObjects.GLOBE]: Globe,
  [MainObjects.TOASTER]: Toaster,
  [MainObjects.LOVEBIRDS]: Lovebirds,
  [RareObjects.CHAMELEON]: Chameleon,
  [SmallObjects.PLANT]: Plant,
  [SmallObjects.BOOKS]: Books,
  [SmallObjects.BALL]: Ball,
  [SmallObjects.LETTER]: Letter,
  [SmallObjects.CAMERA]: Camera,
  [SmallObjects.BABY_BOTTLE]: BabyBottle,
  [SmallObjects.ROLLER_SKATE]: RollingSkate,
  [SmallObjects.PARTY_POPPER]: PartyPopper,
  [SmallObjects.COMPASS]: Compass,
  [SmallObjects.RING_BOX]: RingBox,
  [SmallObjects.HOUSE_KEYS]: HouseKeys,
  [SmallObjects.BABY_RATTLE]: BabyRattle,
}
