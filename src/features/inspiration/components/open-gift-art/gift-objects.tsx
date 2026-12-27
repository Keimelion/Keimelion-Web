import { Ball } from './ball'
import { Balloons } from './balloons'
import { Books } from './books'
import { Cake } from './cake'
import { Camera } from './camera'
import { Chameleon } from './chameleon'
import type { GiftObjectProps } from './gift-object-props'
import { Lamp } from './lamp'
import { Letter } from './letter'
import { MainObjects, RareObjects, SmallObjects, TallObjects } from './pick-gift-contents'
import type { GiftObjectName } from './pick-gift-contents'
import { Pinwheel } from './pinwheel'
import { Plant } from './plant'
import { Rabbit } from './rabbit'
import { Robot } from './robot'
import { TeddyBear } from './teddy-bear'
import { Ukulele } from './ukulele'

// Every object is drawn around the middle of the box opening: y = 0 is the rim, what is below is hidden.
export const GIFT_OBJECTS: Readonly<
  Record<GiftObjectName, (props: GiftObjectProps) => React.JSX.Element>
> = {
  [TallObjects.LAMP]: Lamp,
  [TallObjects.BALLOONS]: Balloons,
  [TallObjects.UKULELE]: Ukulele,
  [TallObjects.PINWHEEL]: Pinwheel,
  [MainObjects.TEDDY_BEAR]: TeddyBear,
  [MainObjects.RABBIT]: Rabbit,
  [MainObjects.ROBOT]: Robot,
  [MainObjects.CAKE]: Cake,
  [RareObjects.CHAMELEON]: Chameleon,
  [SmallObjects.PLANT]: Plant,
  [SmallObjects.BOOKS]: Books,
  [SmallObjects.BALL]: Ball,
  [SmallObjects.LETTER]: Letter,
  [SmallObjects.CAMERA]: Camera,
}
