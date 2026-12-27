import { MainObjects, RareObjects, SmallObjects, TallObjects } from '../round/pick-gift-contents'
import type { GiftObjectName } from '../round/pick-gift-contents'
import { BALL_DURATION_S, Ball } from './ball/ball'
import { BALLOONS_DURATION_S, Balloons } from './balloons'
import { Books } from './books/books'
import { BOOKS_DURATION_S } from './books/open-book'
import { Cake } from './cake'
import { CAMERA_DURATION_S, Camera } from './camera'
import { Chameleon } from './chameleon'
import type { GiftObjectProps } from './gift-object-props'
import { Lamp } from './lamp'
import { LETTER_DURATION_S, Letter } from './letter'
import { Pinwheel } from './pinwheel'
import { Plant } from './plant'
import { Rabbit } from './rabbit'
import { Robot } from './robot'
import { TeddyBear } from './teddy-bear'
import { Ukulele } from './ukulele'

const DEFAULT_DURATION_S = 2.6

interface GiftObject {
  Drawing: (props: GiftObjectProps) => React.JSX.Element
  durationS: number
}

// Every object is drawn around the middle of the box opening: y = 0 is the rim, what is below is hidden.
export const GIFT_OBJECTS: Readonly<Record<GiftObjectName, GiftObject>> = {
  [TallObjects.LAMP]: { Drawing: Lamp, durationS: DEFAULT_DURATION_S },
  [TallObjects.BALLOONS]: { Drawing: Balloons, durationS: BALLOONS_DURATION_S },
  [TallObjects.UKULELE]: { Drawing: Ukulele, durationS: DEFAULT_DURATION_S },
  [TallObjects.PINWHEEL]: { Drawing: Pinwheel, durationS: DEFAULT_DURATION_S },
  [MainObjects.TEDDY_BEAR]: { Drawing: TeddyBear, durationS: DEFAULT_DURATION_S },
  [MainObjects.RABBIT]: { Drawing: Rabbit, durationS: DEFAULT_DURATION_S },
  [MainObjects.ROBOT]: { Drawing: Robot, durationS: DEFAULT_DURATION_S },
  [MainObjects.CAKE]: { Drawing: Cake, durationS: DEFAULT_DURATION_S },
  [RareObjects.CHAMELEON]: { Drawing: Chameleon, durationS: DEFAULT_DURATION_S },
  [SmallObjects.PLANT]: { Drawing: Plant, durationS: DEFAULT_DURATION_S },
  [SmallObjects.BOOKS]: { Drawing: Books, durationS: BOOKS_DURATION_S },
  [SmallObjects.BALL]: { Drawing: Ball, durationS: BALL_DURATION_S },
  [SmallObjects.LETTER]: { Drawing: Letter, durationS: LETTER_DURATION_S },
  [SmallObjects.CAMERA]: { Drawing: Camera, durationS: CAMERA_DURATION_S },
}
