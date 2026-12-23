import { motion } from 'motion/react'

const GLASS_PATH = 'M41 222C39 254 46 281 58 286H86C98 281 105 254 103 222z'
const COFFEE_PATH = 'M48 232C49 258 56 275 72 276 88 275 95 258 96 232z'
const FOAM_PATH = 'M48 230h48c0 5 0 8-1 12H49c-1-4-1-7-1-12z'
const STEAM_PERIOD_S = 3.6
const STEAM_SPIRAL_PATH = 'M0 0C-7-8 8-14 3-26C-1-36-15-33-14-24C-13-16-2-17-3-24C-4-28-9-28-9-24'
const STEAM_SPIRALS = [
  { position: 'translate(66 216)', delay: 0 },
  { position: 'translate(78 216) scale(-0.8 0.8)', delay: STEAM_PERIOD_S / 2 },
] as const

interface GlassCoffeeProps {
  shouldReduceMotion: boolean
}

export function GlassCoffee({ shouldReduceMotion }: GlassCoffeeProps): React.JSX.Element {
  return (
    <g>
      <rect x="30" y="286" width="84" height="8" rx="4" className="fill-parcel-right" />
      <path d={GLASS_PATH} className="fill-tint-sky/40" />
      <path d={COFFEE_PATH} className="fill-parcel-edge" />
      <path d={FOAM_PATH} className="fill-gift-ribbon" />
      <Steam
        key={shouldReduceMotion ? 'still' : 'rising'}
        shouldReduceMotion={shouldReduceMotion}
      />
    </g>
  )
}

function Steam({ shouldReduceMotion }: GlassCoffeeProps): React.JSX.Element {
  return (
    <g fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-muted-foreground/60">
      {STEAM_SPIRALS.map(({ position, delay }) => (
        <g key={position} transform={position}>
          {shouldReduceMotion ? (
            <path d={STEAM_SPIRAL_PATH} />
          ) : (
            <motion.path
              d={STEAM_SPIRAL_PATH}
              initial={{ opacity: 0, pathLength: 0, y: 4 }}
              animate={{ opacity: [0, 1, 1, 0], pathLength: [0, 0.5, 1, 1], y: [4, 0, -8, -20] }}
              transition={{
                duration: STEAM_PERIOD_S,
                delay,
                times: [0, 0.25, 0.6, 1],
                ease: 'linear',
                repeat: Infinity,
              }}
            />
          )}
        </g>
      ))}
    </g>
  )
}
