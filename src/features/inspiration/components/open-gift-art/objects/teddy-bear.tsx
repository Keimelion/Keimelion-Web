import { BowGlyph } from '@/components/icons'
import { HEART_PATH } from '../effects/glyph-paths'
import { Dance } from '../effects/dance'
import { PlayOnce } from '../effects/play-once'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import type { GiftObjectProps } from './gift-object-props'
import { PlushFace } from './plush-face'

const TEDDY_HEARTS: readonly RisingGlyph[] = [
  { x: 0, y: -98, className: 'fill-brand' },
  { x: -26, y: -90, className: 'fill-tint-rose' },
  { x: 26, y: -90, className: 'fill-tint-rose' },
]
const HUG = {
  rotate: [0, -7, 7, -4, 0],
  scaleY: [1, 0.94, 1.03, 1, 1],
  transition: { duration: 0.8 },
}

export function TeddyBear({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  return (
    <Dance rattles={nudges.rattle}>
      <PlayOnce taps={taps + nudges.bounce} animation={HUG}>
        <g>
          <g className="fill-parcel-right">
            <circle cx="-23" cy="-85" r="13" />
            <circle cx="23" cy="-85" r="13" />
            <ellipse cy="-1" rx="36" ry="38" />
            <ellipse cx="-34" cy="-20" rx="11" ry="18" transform="rotate(38 -34 -20)" />
            <ellipse cx="34" cy="-20" rx="11" ry="18" transform="rotate(-38 34 -20)" />
            <circle cy="-62" r="33" />
          </g>
          <g className="fill-parcel-tape-top">
            <circle cx="-23" cy="-85" r="6.5" />
            <circle cx="23" cy="-85" r="6.5" />
            <ellipse cy="-51" rx="15" ry="12" />
          </g>
          <PlushFace flashes={nudges.flash} />
          <g transform="translate(0 -26) scale(.36) translate(-50 -46)" className="text-brand">
            <BowGlyph />
          </g>
        </g>
      </PlayOnce>
      <RisingGlyphs taps={taps} path={HEART_PATH} glyphs={TEDDY_HEARTS} />
    </Dance>
  )
}
