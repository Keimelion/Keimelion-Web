import { motion } from 'motion/react'
import { useState } from 'react'
import { MotionDurations, MotionEasings } from '@/lib/motion'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import { RockOnChange } from '../effects/rock-on-change'
import { BLOOM_CYCLE_TAPS } from '../round/tap-counts'
import type { GiftObjectProps } from './gift-object-props'
import { WindblownPetals } from './windblown-petals'

const SWAY_DEGREES = 11
const PETAL_DEGREES = [0, 72, 144, 216, 288] as const
const PETAL_PATH = 'M0 0c-5-3-5-9 0-11 5 2 5 8 0 11z'
const FLOWERS = [
  { x: -1, y: -66, className: 'fill-tint-rose' },
  { x: 35, y: -44, className: 'fill-tint-mustard' },
  { x: -33, y: -42, className: 'fill-tint-lilac' },
  { x: 14, y: -26, className: 'fill-brand' },
  { x: -15, y: -20, className: 'fill-tint-sky' },
] as const
const FLYING_PETALS: readonly RisingGlyph[] = FLOWERS.map(({ x, y, className }) => ({
  x,
  y,
  className,
}))

export function Plant({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const bloomCount = taps % BLOOM_CYCLE_TAPS
  const [seen, setSeen] = useState({ taps, wind: nudges.wind, blownCount: 0, isWindblown: false })
  if (seen.wind !== nudges.wind) {
    setSeen({
      taps,
      wind: nudges.wind,
      blownCount: seen.taps % BLOOM_CYCLE_TAPS,
      isWindblown: true,
    })
  }
  if (seen.wind === nudges.wind && seen.taps !== taps) {
    setSeen({ taps, wind: nudges.wind, blownCount: 0, isWindblown: false })
  }
  const hasJustShed = taps > 0 && bloomCount === 0 && !seen.isWindblown
  return (
    <g>
      <RockOnChange trigger={taps + nudges.wind} degrees={SWAY_DEGREES}>
        <g className="fill-tint-mint">
          <path d="M0 6c-14-26-12-52 2-74 14 22 14 48-2 74z" />
          <path d="M0 6c2-28 14-44 36-50 2 26-12 44-36 50z" />
          <path d="M0 6c-22-8-34-24-34-48 22 8 34 24 34 48z" />
        </g>
        <path
          d="M0 4c-2-22-1-38 2-54M2 4c6-18 14-28 24-36M-2 4c-6-16-13-26-22-34"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-gift-ribbon/60"
        />
        {FLOWERS.slice(0, bloomCount).map(({ x, y, className }) => (
          <g key={className} transform={`translate(${String(x)} ${String(y)})`}>
            <motion.g
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: MotionDurations.L, ease: MotionEasings.SPRING }}
            >
              {PETAL_DEGREES.map((degrees) => (
                <path
                  key={degrees}
                  d={PETAL_PATH}
                  transform={`rotate(${String(degrees)})`}
                  className={className}
                />
              ))}
              <circle r="3.5" className="fill-gift-ribbon" />
            </motion.g>
          </g>
        ))}
      </RockOnChange>
      {hasJustShed ? <RisingGlyphs taps={taps} path={PETAL_PATH} glyphs={FLYING_PETALS} /> : null}
      <WindblownPetals
        key={nudges.wind}
        path={PETAL_PATH}
        flowers={FLOWERS.slice(0, seen.blownCount)}
      />
    </g>
  )
}
