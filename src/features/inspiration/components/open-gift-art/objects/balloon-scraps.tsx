import { motion } from 'motion/react'
import { CORK_HIT_S } from '../effects/cork-flight'

const SCRAPS = [
  { x: -34, y: -22, spin: 160 },
  { x: -12, y: -40, spin: -140 },
  { x: 18, y: -36, spin: 200 },
  { x: 38, y: -12, spin: -180 },
  { x: 24, y: 22, spin: 150 },
  { x: -26, y: 20, spin: -160 },
] as const
const SCRAP_FALL_PX = 70
const SCRAP_S = 0.9

interface BalloonScrapsProps {
  className: string
}

export function BalloonScraps({ className }: BalloonScrapsProps): React.JSX.Element {
  return (
    <g className={`pointer-events-none ${className}`}>
      {SCRAPS.map(({ x, y, spin }) => (
        <motion.path
          key={x}
          d="M-7-4c5-4 10-2 13 2-3 5-9 7-14 4z"
          initial={{ opacity: 0 }}
          animate={{
            x: [x * 0.3, x, x * 1.2],
            y: [y * 0.3, y, y + SCRAP_FALL_PX],
            rotate: [0, spin / 2, spin],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: SCRAP_S,
            delay: CORK_HIT_S,
            times: [0, 0.25, 1],
            ease: ['easeOut', 'easeIn'],
          }}
        />
      ))}
    </g>
  )
}
