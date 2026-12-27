import { PlayOnce } from '../effects/play-once'
import type { GiftObjectProps } from './gift-object-props'

const LEFT_JINGLE = { rotate: [0, -20, 14, -12, 7, 0], transition: { duration: 1 } }
const MIDDLE_JINGLE = { rotate: [0, 12, -16, 10, -6, 0], transition: { duration: 1.1 } }
const RIGHT_JINGLE = { rotate: [0, 22, -10, 14, -5, 0], transition: { duration: 0.9 } }
const JUMP = { y: [0, -16, 0, -6, 0], transition: { duration: 0.9 } }
const KEY_PATH = 'M-4-6v-50a4 4 0 0 1 8 0v4h8v7H4v6h6v7H4v26z'

export function HouseKeys({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const jingles = taps + nudges.wind
  return (
    <PlayOnce taps={jingles} animation={JUMP}>
      <g transform="scale(1.3)">
        <g transform="translate(-4 0) rotate(-36)">
          <PlayOnce taps={jingles} animation={LEFT_JINGLE}>
            <path d={KEY_PATH} className="fill-tint-mustard" />
          </PlayOnce>
        </g>
        <g transform="translate(4 -2) rotate(38)">
          <PlayOnce taps={jingles} animation={RIGHT_JINGLE}>
            <path d="M0-4v-18" strokeWidth="3" className="stroke-footer" />
            <path d="M-14-24v-18L0-55l14 13v18z" className="fill-tint-lilac" />
            <rect x="-4" y="-36" width="8" height="12" rx="2" className="fill-gift-ribbon" />
          </PlayOnce>
        </g>
        <PlayOnce taps={jingles} animation={MIDDLE_JINGLE}>
          <path d={KEY_PATH} className="fill-tint-sky" />
        </PlayOnce>
        <circle cy="-3" r="12" fill="none" strokeWidth="4" className="stroke-footer" />
      </g>
    </PlayOnce>
  )
}
