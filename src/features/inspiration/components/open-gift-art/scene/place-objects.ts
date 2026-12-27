import { TallObjects } from '../round/pick-gift-contents'
import type { GiftContents, GiftObjectName } from '../round/pick-gift-contents'

const TALL_SLOTS = ['translate(164 206) rotate(-9)', 'translate(258 206) rotate(7)'] as const
const MAIN_SLOTS = ['translate(210 206)'] as const
const SMALL_SLOTS = ['translate(157 206) rotate(-6)', 'translate(264 206) rotate(6)'] as const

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
