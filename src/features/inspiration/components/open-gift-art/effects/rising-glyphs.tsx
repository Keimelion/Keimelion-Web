import { motion } from 'motion/react'
import { useIsStill } from './still-context'

const RISE_DURATION_S = 1.4
const RISE_STEP_S = 0.18
const RISE_HEIGHT_PX = 52
const SWAY_PX = 7

export interface RisingGlyph {
  x: number
  y: number
  className: string
}

interface RisingGlyphsProps {
  taps: number
  path: string
  glyphs: readonly RisingGlyph[]
}

export function RisingGlyphs({ taps, path, glyphs }: RisingGlyphsProps): React.JSX.Element | null {
  const isStill = useIsStill()
  if (taps === 0 || isStill) return null
  return (
    <g key={taps} className="pointer-events-none">
      {glyphs.map(({ x, y, className }, order) => (
        <g key={`${String(x)}:${String(y)}`} transform={`translate(${String(x)} ${String(y)})`}>
          <motion.path
            d={path}
            className={className}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.4, 1, 1, 0.9],
              x: [0, SWAY_PX, -SWAY_PX, 0],
              y: [0, -RISE_HEIGHT_PX / 3, -(RISE_HEIGHT_PX * 2) / 3, -RISE_HEIGHT_PX],
            }}
            transition={{
              duration: RISE_DURATION_S,
              delay: order * RISE_STEP_S,
              ease: 'easeOut',
            }}
          />
        </g>
      ))}
    </g>
  )
}
