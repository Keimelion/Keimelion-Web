import { PlayOnce } from '../effects/play-once'
import type { GiftObjectProps } from './gift-object-props'

const NEEDLE_SPIN = {
  rotate: [0, 560, 690, 735, 712, 724, 720],
  transition: { duration: 2.2, times: [0, 0.45, 0.62, 0.74, 0.84, 0.93, 1] },
}
const WOBBLE = { rotate: [0, -8, 7, -4, 0], transition: { duration: 0.9 } }
const QUARTERS_DEGREES = [0, 90, 180, 270] as const

export function Compass({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  return (
    <PlayOnce taps={taps + nudges.wind} animation={WOBBLE}>
      <circle cy="-62" r="7" fill="none" strokeWidth="4" className="stroke-tint-mustard" />
      <rect x="-5" y="-58" width="10" height="8" className="fill-tint-mustard" />
      <circle cy="-24" r="30" className="fill-tint-mustard" />
      <circle cy="-24" r="23" className="fill-gift-ribbon" />
      {QUARTERS_DEGREES.map((degrees) => (
        <path
          key={degrees}
          d="M0-20v4"
          strokeWidth="3"
          strokeLinecap="round"
          transform={`translate(0 -24) rotate(${String(degrees)})`}
          className="stroke-footer"
        />
      ))}
      <g transform="translate(0 -24) rotate(28)">
        <PlayOnce taps={taps + nudges.wind} animation={NEEDLE_SPIN} originY={0.5}>
          <path d="M0-15L5 0h-10z" className="fill-brand" />
          <path d="M0 15L5 0h-10z" className="fill-tint-sky" />
        </PlayOnce>
        <circle r="3" className="fill-footer" />
      </g>
    </PlayOnce>
  )
}
