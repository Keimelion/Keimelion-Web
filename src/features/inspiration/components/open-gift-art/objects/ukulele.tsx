import { MotionDurations } from '@/lib/motion'
import { PlayOnce } from '../effects/play-once'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import type { GiftObjectProps } from './gift-object-props'
import { playPluck } from './play-pluck'

const Pitches = {
  G4: 392,
  A4: 440,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
} as const
const { G4, A4, B4, C5, D5, E5, F5, G5 } = Pitches
const HAPPY_BIRTHDAY: readonly number[] = [
  ...[G4, G4, A4, G4, C5, B4],
  ...[G4, G4, A4, G4, D5, C5],
  ...[G4, G4, G5, E5, C5, B4, A4],
  ...[F5, F5, E5, C5, D5, C5],
]
const TAP_AREA_PATH =
  'M-18-166h36V-78a30 30 0 0 1 12 44 36 36 0 0 1-8 60h-44a36 36 0 0 1-8-60 30 30 0 0 1 12-44z'
const NOTE_PATH = 'M-1 5V-13l11 4v5L2-7V5a5 4 0 1 1-3-3.5z'
const UKULELE_NOTES: readonly RisingGlyph[] = [
  { x: 30, y: -62, className: 'fill-brand' },
  { x: -36, y: -58, className: 'fill-tint-sky' },
  { x: 40, y: -84, className: 'fill-tint-mint' },
]
const STRUM = { rotate: [0, -3, 2, -1, 0], transition: { duration: MotionDurations.L } }
const VIBRATE = {
  x: [0, 1.6, -1.6, 1.4, -1.4, 1, -1, 0.5, -0.5, 0],
  transition: { duration: 0.9 },
}

export function Ukulele({ taps }: GiftObjectProps): React.JSX.Element {
  function playNextNote(): void {
    const frequency = HAPPY_BIRTHDAY[taps % HAPPY_BIRTHDAY.length]
    if (frequency !== undefined) playPluck(frequency)
  }

  return (
    <g onClick={playNextNote}>
      <path d={TAP_AREA_PATH} className="fill-transparent" />
      <PlayOnce taps={taps} animation={STRUM}>
        <g>
          <rect x="-11" y="-164" width="22" height="28" rx="6" className="fill-parcel-edge" />
          <path
            d="M-15-157h4m-4 12h4m22-12h4m-4 12h4"
            strokeWidth="4"
            strokeLinecap="round"
            className="stroke-gift-ribbon"
          />
          <circle cy="-52" r="25" className="fill-tint-mustard" />
          <circle cy="-8" r="34" className="fill-tint-mustard" />
          <rect x="-6" y="-140" width="12" height="82" className="fill-parcel-edge" />
          <circle cy="-46" r="10" className="fill-footer" />
          <PlayOnce taps={taps} animation={VIBRATE}>
            <path d="M-2-140V20M2-140V20" strokeWidth="1" className="stroke-gift-ribbon" />
          </PlayOnce>
        </g>
      </PlayOnce>
      <RisingGlyphs taps={taps} path={NOTE_PATH} glyphs={UKULELE_NOTES} />
    </g>
  )
}
