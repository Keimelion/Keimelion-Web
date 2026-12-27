import { motion } from 'motion/react'
import { useId } from 'react'
import { MotionEasings } from '@/lib/motion'
import { HEART_PATH } from '../effects/glyph-paths'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import { RockOnChange } from '../effects/rock-on-change'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'
import { ShelfFrame } from './shelf-frame'

const VASE_PATH = 'M46 14h28v18c0 10 22 20 22 46a38 38 0 0 1-72 0c0-26 22-36 22-46z'
const SWAY_DEGREES = 6
const BLOOM_STEP_S = 0.16
const PETAL_DEGREES = [0, 60, 120, 180, 240, 300] as const
const PETAL_PATH = 'M0-3c-7-5-7-14 0-17 7 3 7 12 0 17z'
const FLOWERS = [
  { x: -24, y: -122, scale: 0.8, className: 'fill-tint-lilac' },
  { x: 24, y: -126, scale: 0.85, className: 'fill-tint-mustard' },
  { x: 0, y: -146, scale: 1, className: 'fill-tint-rose' },
] as const
const VASE_HEARTS: readonly RisingGlyph[] = [
  { x: 0, y: -160, className: 'fill-brand' },
  { x: -28, y: -136, className: 'fill-tint-rose' },
  { x: 28, y: -140, className: 'fill-tint-rose' },
]

export function Vase({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const bodyId = useId()
  const isStill = useIsStill()
  const isBlooming = taps > 0 && !isStill
  return (
    <g>
      <RockOnChange trigger={taps + nudges.wind} degrees={SWAY_DEGREES}>
        <path
          d="M0-54v-92M-2-54c0-28-8-48-22-68M2-54c0-28 8-50 22-72"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-tint-mint"
        />
        <path
          d="M-9-92c-13 1-21-5-24-15 13-1 21 5 24 15zM9-94c13 1 21-5 24-15-13-1-21 5-24 15z"
          className="fill-tint-mint"
        />
        {FLOWERS.map(({ x, y, scale, className }, order) => (
          <g
            key={className}
            transform={`translate(${String(x)} ${String(y)}) scale(${String(scale)})`}
          >
            <motion.g
              key={taps}
              initial={false}
              animate={isBlooming ? { scale: [1, 0.25, 1], rotate: [0, -60, 0] } : {}}
              transition={{
                duration: 0.9,
                delay: order * BLOOM_STEP_S,
                ease: MotionEasings.SPRING,
              }}
            >
              {PETAL_DEGREES.map((degrees) => (
                <path
                  key={degrees}
                  d={PETAL_PATH}
                  transform={`rotate(${String(degrees)})`}
                  className={className}
                />
              ))}
              <circle r="6" className="fill-gift-ribbon" />
            </motion.g>
          </g>
        ))}
        <ShelfFrame size={84} bottom={12}>
          <clipPath id={bodyId}>
            <path d={VASE_PATH} />
          </clipPath>
          <path d={VASE_PATH} className="fill-tint-sky" />
          <path
            d="M29 72h62M28 86h64"
            strokeWidth="6"
            className="stroke-gift-ribbon"
            clipPath={`url(#${bodyId})`}
          />
          <rect x="40" y="10" width="40" height="10" rx="5" className="fill-footer" />
        </ShelfFrame>
      </RockOnChange>
      <RisingGlyphs taps={taps} path={HEART_PATH} glyphs={VASE_HEARTS} />
    </g>
  )
}
