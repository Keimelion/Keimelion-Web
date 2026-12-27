import type { CorkTarget } from '../effects/cork-flight'
import { TallObjects } from '../round/gift-object-names'
import type { GiftObjectName } from '../round/gift-object-names'
import type { GiftContents } from '../round/pick-gift-contents'

const TALL_SLOTS = ['translate(164 206) rotate(-9)', 'translate(258 206) rotate(7)'] as const
const MAIN_SLOTS = ['translate(210 206)'] as const
const SMALL_SLOTS = ['translate(157 206) rotate(-6)', 'translate(264 206) rotate(6)'] as const

const BALLOON_FROM_LEFT_CORK: CorkTarget = { x: 116, y: 29 }
const BALLOON_FROM_RIGHT_CORK: CorkTarget = { x: -148, y: 35 }

export interface PlacedObject {
  name: GiftObjectName
  slot: string | undefined
}

export function placeObjects({ tall, main, small }: GiftContents): PlacedObject[] {
  return [
    ...tall.map((name, index) => ({ name, slot: TALL_SLOTS[index] })),
    ...main.map((name, index) => ({ name, slot: MAIN_SLOTS[index] })),
    ...small.map((name, index) => ({ name, slot: SMALL_SLOTS[index] })),
  ]
}

export function getLampSlot(contents: GiftContents): string | undefined {
  return placeObjects(contents).find(({ name }) => name === TallObjects.LAMP)?.slot
}

export function getCorkTarget({ tall }: GiftContents): CorkTarget | null {
  if (!tall.includes(TallObjects.BALLOONS)) return null
  return tall[0] === TallObjects.CHAMPAGNE ? BALLOON_FROM_LEFT_CORK : BALLOON_FROM_RIGHT_CORK
}
