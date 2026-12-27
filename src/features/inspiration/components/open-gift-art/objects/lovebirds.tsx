import { BLINK } from '../effects/blink'
import { HEART_PATH } from '../effects/glyph-paths'
import { PlayOnce } from '../effects/play-once'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import type { GiftObjectProps } from './gift-object-props'

const HEARTS: readonly RisingGlyph[] = [
  { x: 0, y: -74, className: 'fill-brand' },
  { x: -15, y: -82, className: 'fill-tint-rose' },
  { x: 15, y: -86, className: 'fill-tint-rose' },
]
const KISS = {
  x: [0, -4, 0, -2, 0, 0],
  rotate: [0, -7, 2, -3, 2, 0],
  transition: { duration: 1.5, times: [0, 0.15, 0.35, 0.5, 0.65, 1] },
}
const FLUTTER = { rotate: [0, -24, 6, -20, 4, 0], transition: { duration: 0.9 } }

export function Lovebirds({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  return (
    <g>
      <g transform="translate(-25 0)">
        <Lovebird taps={taps} nudges={nudges} className="fill-tint-sky">
          <path d="M-12-74h20v-13H-12z" className="fill-footer" />
          <path d="M-18-74h32" strokeWidth="4" strokeLinecap="round" className="stroke-footer" />
        </Lovebird>
      </g>
      <g transform="translate(25 0) scale(-1 1)">
        <Lovebird taps={taps} nudges={nudges} className="fill-tint-rose">
          <path d="M-2-72l-12-8v14zM-2-72l12-8v14z" className="fill-gift-ribbon" />
          <circle cx="-2" cy="-72" r="4" className="fill-tint-mustard" />
        </Lovebird>
      </g>
      <RisingGlyphs taps={taps} path={HEART_PATH} glyphs={HEARTS} />
    </g>
  )
}

interface LovebirdProps extends GiftObjectProps {
  className: string
  children: React.ReactNode
}

function Lovebird({ taps, nudges, className, children }: LovebirdProps): React.JSX.Element {
  return (
    <PlayOnce taps={taps} animation={KISS}>
      <path d="M-20 34v-84a18 22 0 0 1 36 0v84z" className={className} />
      <path d="M15-56l10 5-10 6z" className="fill-tint-mustard" />
      <path d="M-4 34v-44a10 18 0 0 1 20 0v44z" className="fill-gift-ribbon" />
      <g className="fill-footer">
        <PlayOnce taps={nudges.flash} animation={BLINK} originY={0.5}>
          <circle cx="6" cy="-56" r="3.5" />
        </PlayOnce>
      </g>
      <PlayOnce taps={taps} animation={FLUTTER} originY={0}>
        <path d="M-19-34c12 0 18 10 14 30-10-2-16-12-14-30z" className="fill-footer/20" />
      </PlayOnce>
      {children}
    </PlayOnce>
  )
}
