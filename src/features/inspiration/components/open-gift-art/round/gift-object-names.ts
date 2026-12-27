export const TallObjects = {
  LAMP: 'lamp',
  BALLOONS: 'balloons',
  UKULELE: 'ukulele',
  PINWHEEL: 'pinwheel',
  VASE: 'vase',
  CHAMPAGNE: 'champagne',
  GIRAFFE: 'giraffe',
  CUCKOO_CLOCK: 'cuckoo-clock',
  RUG: 'rug',
} as const

export type TallObject = (typeof TallObjects)[keyof typeof TallObjects]

export const MainObjects = {
  TEDDY_BEAR: 'teddy-bear',
  RABBIT: 'rabbit',
  ROBOT: 'robot',
  CAKE: 'cake',
  COOKING_POT: 'cooking-pot',
  RETRO_TV: 'retro-tv',
  BACKPACK: 'backpack',
  JACK_IN_THE_BOX: 'jack-in-the-box',
  GLOBE: 'globe',
  TOASTER: 'toaster',
  LOVEBIRDS: 'lovebirds',
} as const

export type MainObject = (typeof MainObjects)[keyof typeof MainObjects]

export const RareObjects = { CHAMELEON: 'chameleon' } as const

export type RareObject = (typeof RareObjects)[keyof typeof RareObjects]

export const SmallObjects = {
  PLANT: 'plant',
  BOOKS: 'books',
  BALL: 'ball',
  LETTER: 'letter',
  CAMERA: 'camera',
  BABY_BOTTLE: 'baby-bottle',
  ROLLER_SKATE: 'roller-skate',
  PARTY_POPPER: 'party-popper',
  COMPASS: 'compass',
  RING_BOX: 'ring-box',
  HOUSE_KEYS: 'house-keys',
  BABY_RATTLE: 'baby-rattle',
} as const

export type SmallObject = (typeof SmallObjects)[keyof typeof SmallObjects]

export type GiftObjectName = TallObject | MainObject | RareObject | SmallObject
