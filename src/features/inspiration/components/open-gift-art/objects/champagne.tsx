import { motion } from 'motion/react'
import type { TargetAndTransition } from 'motion/react'
import { useContext } from 'react'
import { CORK_HIT_S, CorkTargetContext } from '../effects/cork-flight'
import type { CorkTarget } from '../effects/cork-flight'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import { ChampagneFoam } from './champagne-foam'
import type { GiftObjectProps } from './gift-object-props'

const RECOIL = {
  y: [0, 8, -4, 0],
  rotate: [0, -3, 3, 0],
  transition: { duration: 0.6 },
}
const CORK_S = 2.4
const CORK_ARC_PX = 45
const CORK_DROP_PX = 60
const CORK_POP = {
  y: [0, -110, -150, -40, -24, 0],
  x: [0, 14, 34, 52, 0, 0],
  rotate: [0, 220, 420, 640, 0, 0],
  opacity: [1, 1, 1, 0, 0, 1],
  transition: { duration: CORK_S, times: [0, 0.18, 0.34, 0.6, 0.85, 1] },
}

export function Champagne({ taps }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  const corkTarget = useContext(CorkTargetContext)
  const corkFlight = corkTarget === null ? CORK_POP : flyTo(corkTarget)
  return (
    <g>
      <motion.g key={taps} initial={false} animate={taps > 0 && !isStill ? corkFlight : {}}>
        <path d="M-7-146h14l3-10a10 8 0 0 0-20 0z" className="fill-parcel-tape-top" />
      </motion.g>
      <PlayOnce taps={taps} animation={RECOIL}>
        <path
          d="M-8-146H8v38c0 12 14 18 14 38V40h-44V-70c0-20 14-26 14-38z"
          className="fill-tint-mint"
        />
        <path d="M-10-148h20v26h-20z" className="fill-tint-mustard" />
        <rect x="-22" y="-62" width="44" height="36" className="fill-gift-ribbon" />
        <path
          d="M-12-50h24m-19 10h14"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-brand"
        />
        <path
          d="M-14-74c1-9 6-13 9-20"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-gift-ribbon/45"
        />
      </PlayOnce>
      {taps > 0 && !isStill ? <ChampagneFoam key={`foam-${String(taps)}`} /> : null}
    </g>
  )
}

function flyTo({ x, y }: CorkTarget): TargetAndTransition {
  const hitTime = CORK_HIT_S / CORK_S
  return {
    x: [0, x / 2, x, x, 0, 0],
    y: [0, -CORK_ARC_PX, y, y + CORK_DROP_PX, -24, 0],
    rotate: [0, 180, 360, 500, 0, 0],
    opacity: [1, 1, 1, 0, 0, 1],
    transition: { duration: CORK_S, times: [0, hitTime / 2, hitTime, hitTime * 2, 0.85, 1] },
  }
}
