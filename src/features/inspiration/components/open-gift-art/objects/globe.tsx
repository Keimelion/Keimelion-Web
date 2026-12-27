import { motion } from 'motion/react'
import { useId } from 'react'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const WORLD_WIDTH = 120
const SPIN_TURNS = 3
const WORLD_COPIES = Array.from({ length: SPIN_TURNS + 2 }, (_, copy) => (copy - 1) * WORLD_WIDTH)
const SPIN = {
  x: [0, -WORLD_WIDTH * SPIN_TURNS],
  transition: { duration: 2.4, ease: [0.15, 0.6, 0.3, 1] as const },
}
const CONTINENTS_PATH =
  'M-34-24c8-8 22-8 26-1 2 6-6 8-8 14-3 6-10 4-13-2-3-4-8-6-5-11zM-14 4c7-3 14 2 13 9-1 8-7 11-9 18-5-3-6-10-6-15 0-5-2-9 2-12zM16-26c10-7 30-6 38 1 4 6-4 10-10 10-4 5-8 8-13 4-4 5-11 3-13-3-2-4-6-8-2-12zM18 0c8-4 17 0 17 7-1 8-7 10-9 18-6-2-7-10-9-14-2-4-3-8 1-11zM54 16c6-3 13 0 12 5-2 5-11 6-14 2-1-3-1-5 2-7z'

export function Globe({ taps }: GiftObjectProps): React.JSX.Element {
  const sphereId = useId()
  const isStill = useIsStill()
  return (
    <g>
      <path d="M-5-12H5v26H-5z" className="fill-parcel-edge" />
      <rect x="-26" y="-2" width="52" height="24" rx="6" className="fill-parcel-edge" />
      <path
        d="M-22-104A48 48 0 1 0 36-30"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        className="stroke-tint-mustard"
      />
      <g transform="translate(0 -62) rotate(18)">
        <clipPath id={sphereId}>
          <circle r="39" />
        </clipPath>
        <circle r="39" className="fill-tint-sky" />
        <g clipPath={`url(#${sphereId})`}>
          <motion.g key={taps} initial={false} animate={taps > 0 && !isStill ? SPIN : {}}>
            {WORLD_COPIES.map((x) => (
              <path
                key={x}
                d={CONTINENTS_PATH}
                transform={`translate(${String(x)} 0)`}
                className="fill-tint-mint"
              />
            ))}
          </motion.g>
          <path
            d="M-27-14c2-8 7-13 13-16"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            className="stroke-gift-ribbon/50"
          />
        </g>
        <circle cy="-43" r="4" className="fill-footer" />
      </g>
    </g>
  )
}
