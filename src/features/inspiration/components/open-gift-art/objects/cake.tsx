import { motion } from 'motion/react'
import type { TargetAndTransition } from 'motion/react'
import { PlayOnce } from '../effects/play-once'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const CANDLES = [
  { x: -20, flickerPeriod: 1.3, relightDelay: 0 },
  { x: 0, flickerPeriod: 1.7, relightDelay: 0.35 },
  { x: 20, flickerPeriod: 1.5, relightDelay: 0.7 },
] as const
const SMOKE_PATH = 'M0 0a4 4 0 1 0 .1 0z'
const SMOKE: readonly RisingGlyph[] = CANDLES.map(({ x }) => ({
  x,
  y: -104,
  className: 'fill-muted-foreground/40',
}))
const BLOW_OUT_S = 0.2
const DARK_S = 1.6
const RELIGHT_S = 0.5

export function Cake({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const puffs = taps + nudges.wind
  return (
    <g>
      {CANDLES.map(({ x, flickerPeriod, relightDelay }) => (
        <g key={x} transform={`translate(${String(x)} -82)`}>
          <rect x="-3" y="-16" width="6" height="22" className="fill-tint-sky" />
          <path d="M0-15v-5" strokeWidth="1.5" className="stroke-footer" />
          <PlayOnce taps={puffs} animation={buildMagicRelight(relightDelay)}>
            <Flame flickerPeriod={flickerPeriod} />
          </PlayOnce>
        </g>
      ))}
      <RisingGlyphs taps={puffs} path={SMOKE_PATH} glyphs={SMOKE} />
      <rect x="-32" y="-78" width="64" height="40" rx="8" className="fill-gift-ribbon" />
      <path
        d="M-32-70a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v10a8 8 0 0 1-16 0 8 8 0 0 1-16 0 8 8 0 0 1-16 0 8 8 0 0 1-16 0z"
        className="fill-brand"
      />
      <rect x="-44" y="-40" width="88" height="60" rx="8" className="fill-parcel-tape-top" />
      <path
        d="M-44-32a8 8 0 0 1 8-8h72a8 8 0 0 1 8 8v8a11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0z"
        className="fill-tint-rose"
      />
    </g>
  )
}

function buildMagicRelight(relightDelay: number): TargetAndTransition {
  const relightStart = BLOW_OUT_S + DARK_S + relightDelay
  const duration = relightStart + RELIGHT_S
  return {
    scale: [1, 0, 0, 1.35, 1],
    transition: {
      duration,
      times: [
        0,
        BLOW_OUT_S / duration,
        relightStart / duration,
        (relightStart + RELIGHT_S / 2) / duration,
        1,
      ],
    },
  }
}

interface FlameProps {
  flickerPeriod: number
}

function Flame({ flickerPeriod }: FlameProps): React.JSX.Element {
  const isStill = useIsStill()
  const layers = (
    <>
      <path d="M0-39c9 10 8 20 0 20s-9-9 0-20z" className="fill-tint-mustard" />
      <path d="M0-33c6 7 5 14 0 14s-6-7 0-14z" className="fill-gift-mustard" />
      <path d="M0-27c3 4 3 8 0 8s-3-4 0-8z" className="fill-gift-ribbon" />
    </>
  )
  if (isStill) return <g>{layers}</g>
  return (
    <motion.g
      style={{ originY: 1 }}
      animate={{
        scaleY: [1, 1.12, 0.92, 1.16, 0.96, 1],
        scaleX: [1, 0.92, 1.06, 0.9, 1.04, 1],
        skewX: [0, 5, -4, 3, -6, 0],
      }}
      transition={{ duration: flickerPeriod, ease: 'easeInOut', repeat: Infinity }}
    >
      {layers}
    </motion.g>
  )
}
