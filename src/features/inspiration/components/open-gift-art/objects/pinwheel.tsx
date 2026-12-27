import { motion } from 'motion/react'
import { useIsStill } from '../effects/still-context'

const BLADES = [
  { degrees: 0, className: 'fill-brand' },
  { degrees: 90, className: 'fill-tint-mustard' },
  { degrees: 180, className: 'fill-tint-sky' },
  { degrees: 270, className: 'fill-tint-mint' },
] as const
const REST_DEGREES = 12
const SPIN_DEGREES = 1440
const SPIN_S = 3
const GUST_S = 1.1
const GUST_TRAVEL_PX = 70
const STRAIGHT_GUST_PATH = 'M0 0h26'
const CURLED_GUST_PATH = 'M0 0h26c10 0 10-13 1-13-6 0-7 8-1 8'
const GUSTS = [
  { x: -82, y: -146, path: CURLED_GUST_PATH, delay: 0 },
  { x: -92, y: -118, path: STRAIGHT_GUST_PATH, delay: 0.15 },
  { x: -76, y: -92, path: CURLED_GUST_PATH, delay: 0.35 },
  { x: -88, y: -134, path: STRAIGHT_GUST_PATH, delay: 0.7 },
  { x: -78, y: -104, path: STRAIGHT_GUST_PATH, delay: 0.95 },
] as const

interface PinwheelProps {
  taps: number
}

export function Pinwheel({ taps }: PinwheelProps): React.JSX.Element {
  return (
    <g>
      <rect x="-2.5" y="-122" width="5" height="160" rx="2.5" className="fill-gift-ribbon" />
      <g transform="translate(0 -122)">
        <motion.g
          initial={false}
          animate={{ rotate: REST_DEGREES + taps * SPIN_DEGREES }}
          transition={{ duration: SPIN_S, ease: 'easeOut' }}
        >
          <circle r="42" className="fill-transparent" />
          {BLADES.map(({ degrees, className }) => (
            <g key={degrees} transform={`rotate(${String(degrees)})`} className={className}>
              <path d="M0 0V-40C16-40 28-28 28-12z" />
              <path d="M0 0L28-12 12-2z" className="fill-gift-ribbon/50" />
            </g>
          ))}
          <circle r="5" className="fill-footer" />
        </motion.g>
      </g>
      <Wind taps={taps} />
    </g>
  )
}

function Wind({ taps }: PinwheelProps): React.JSX.Element | null {
  const isStill = useIsStill()
  if (taps === 0 || isStill) return null
  return (
    <g
      key={taps}
      fill="none"
      strokeWidth="2.5"
      strokeLinecap="round"
      className="pointer-events-none stroke-muted-foreground/60"
    >
      {GUSTS.map(({ x, y, path, delay }) => (
        <g key={y} transform={`translate(${String(x)} ${String(y)})`}>
          <motion.path
            d={path}
            initial={{ opacity: 0, pathLength: 0, x: 0 }}
            animate={{ opacity: [0, 1, 1, 0], pathLength: [0, 1, 1, 1], x: GUST_TRAVEL_PX }}
            transition={{ duration: GUST_S, delay, ease: 'easeOut' }}
          />
        </g>
      ))}
    </g>
  )
}
