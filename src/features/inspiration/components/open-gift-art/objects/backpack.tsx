import { motion } from 'motion/react'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'
import { ShelfFrame } from './shelf-frame'

const HOP = {
  y: [0, 5, -12, 0, -3, 0],
  scaleY: [1, 0.94, 1.03, 0.97, 1, 1],
  transition: { duration: 0.9 },
}
const PLANE_FLIGHT = {
  x: [0, -34, -16, 44, 130],
  y: [0, -44, -86, -92, -150],
  rotate: [-70, -60, 5, 14, -22],
  opacity: [0, 1, 1, 1, 0],
  transition: { duration: 2.2, delay: 0.25, times: [0, 0.2, 0.45, 0.7, 1] },
}

export function Backpack({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  return (
    <ShelfFrame size={118} bottom={16}>
      {taps > 0 && !isStill ? (
        <g key={taps} transform="translate(60 26)" className="pointer-events-none">
          <motion.g initial={{ opacity: 0 }} animate={PLANE_FLIGHT}>
            <path d="M-17-9L19 0l-36 11 7-10z" className="fill-gift-ribbon" />
            <path d="M-10 1L19 0l-24 10z" className="fill-tint-sky" />
          </motion.g>
        </g>
      ) : null}
      <PlayOnce taps={taps + nudges.bounce} animation={HOP}>
        <path
          d="M46 24V14a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v10"
          fill="none"
          strokeWidth="6"
          className="stroke-footer"
        />
        <rect x="12" y="66" width="96" height="40" rx="12" className="fill-tint-lilac" />
        <path
          d="M24 50c0-20 14-32 36-32s36 12 36 32v54a12 12 0 0 1-12 12H36a12 12 0 0 1-12-12z"
          className="fill-tint-mint"
        />
        <rect x="34" y="66" width="52" height="38" rx="9" className="fill-tint-mustard" />
        <path d="M34 78h52" strokeWidth="4" className="stroke-footer" />
        <path d="M60 78v9" strokeWidth="5" strokeLinecap="round" className="stroke-footer" />
        <path d="M44 46h32" strokeWidth="6" strokeLinecap="round" className="stroke-gift-ribbon" />
      </PlayOnce>
    </ShelfFrame>
  )
}
