import { motion } from 'motion/react'
import type { RisingGlyph } from '../effects/rising-glyphs'
import { useIsStill } from '../effects/still-context'

const FLIGHT_S = 1.6
const FLOWER_STEP_S = 0.12
const PETAL_STEP_S = 0.09
const PETAL_FLIGHTS = [
  { x: 120, y: -46, degrees: 420 },
  { x: 150, y: -14, degrees: -360 },
  { x: 104, y: -78, degrees: 300 },
] as const

interface WindblownPetalsProps {
  path: string
  flowers: readonly RisingGlyph[]
}

export function WindblownPetals({ path, flowers }: WindblownPetalsProps): React.JSX.Element | null {
  const isStill = useIsStill()
  if (isStill) return null
  return (
    <g className="pointer-events-none">
      {flowers.map(({ x, y, className }, order) => (
        <g key={className} transform={`translate(${String(x)} ${String(y)})`}>
          {PETAL_FLIGHTS.map((flight, petal) => (
            <motion.path
              key={flight.x}
              d={path}
              className={className}
              initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              animate={{
                x: [0, flight.x * 0.35, flight.x * 0.7, flight.x],
                y: [0, flight.y, flight.y * 0.5, flight.y * 0.9],
                rotate: [0, flight.degrees],
                opacity: [1, 1, 1, 0],
              }}
              transition={{
                duration: FLIGHT_S,
                delay: order * FLOWER_STEP_S + petal * PETAL_STEP_S,
                ease: 'easeInOut',
              }}
            />
          ))}
        </g>
      ))}
    </g>
  )
}
