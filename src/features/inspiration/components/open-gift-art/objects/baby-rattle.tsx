import { PlayOnce } from '../effects/play-once'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import type { GiftObjectProps } from './gift-object-props'

const STAR_PATH = 'M0-7l2 5 5 .5-4 3 1.5 5.5L0 4l-4.5 3L-3 1.5l-4-3L-2-2z'
const RATTLE_STARS: readonly RisingGlyph[] = [
  { x: 0, y: -80, className: 'fill-tint-mustard' },
  { x: -24, y: -66, className: 'fill-brand' },
  { x: 24, y: -66, className: 'fill-tint-mint' },
]
const SHAKE = {
  rotate: [0, -26, 24, -24, 22, -18, 12, 0],
  transition: { duration: 1.1 },
}

export function BabyRattle({ taps }: GiftObjectProps): React.JSX.Element {
  return (
    <g>
      <PlayOnce taps={taps} animation={SHAKE}>
        <rect x="-4.5" y="-36" width="9" height="60" rx="4" className="fill-gift-ribbon" />
        <circle cy="-50" r="21" className="fill-tint-sky" />
        <path d="M-21-54h42v9h-42z" className="fill-gift-ribbon" />
        <circle cx="-10" cy="-49.5" r="2.5" className="fill-brand" />
        <circle cy="-49.5" r="2.5" className="fill-tint-mustard" />
        <circle cx="10" cy="-49.5" r="2.5" className="fill-tint-mint" />
        <path
          d="M-4-20c-14-9-18-5-17 1s7 9 17 3zM4-20c14-9 18-5 17 1s-7 9-17 3z"
          className="fill-object-blush"
        />
        <circle cy="-18" r="5" className="fill-brand" />
      </PlayOnce>
      <RisingGlyphs taps={taps} path={STAR_PATH} glyphs={RATTLE_STARS} />
    </g>
  )
}
