import { PotBody, PotLid } from '@/features/browse/components/category-objects'
import { PlayOnce } from '../effects/play-once'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import type { GiftObjectProps } from './gift-object-props'
import { ShelfFrame } from './shelf-frame'

const STEAM_PATH = 'M0 9a7 7 0 1 1 2-13 8 8 0 1 1 9 11 6 6 0 0 1-11 2z'
const POT_STEAM: readonly RisingGlyph[] = [
  { x: 40, y: 38, className: 'fill-gift-ribbon/80' },
  { x: 76, y: 36, className: 'fill-gift-ribbon/80' },
  { x: 56, y: 30, className: 'fill-gift-ribbon/80' },
]
const BUBBLE_OVER = {
  y: [0, -16, -8, -18, -10, -15, 0, -3, 0],
  rotate: [0, -8, 6, -7, 5, -4, 0, 0, 0],
  transition: { duration: 1.7 },
}
const SHAKE = { rotate: [0, -2, 2, -2, 2, -1, 0], transition: { duration: 1.4 } }

export function SimmeringPot({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  return (
    <ShelfFrame size={90} bottom={6}>
      <RisingGlyphs taps={taps} path={STEAM_PATH} glyphs={POT_STEAM} />
      <PlayOnce taps={taps + nudges.bounce} animation={SHAKE}>
        <PotBody />
        <PlayOnce taps={taps} animation={BUBBLE_OVER}>
          <PotLid />
        </PlayOnce>
      </PlayOnce>
    </ShelfFrame>
  )
}
