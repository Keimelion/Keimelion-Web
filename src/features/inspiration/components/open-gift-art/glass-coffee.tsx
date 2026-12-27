import { motion } from 'motion/react'
import { useId, useState } from 'react'
import { RockOnChange } from './rock-on-change'

const GLASS_PATH = 'M41 222C39 254 46 281 58 286H86C98 281 105 254 103 222z'
const COFFEE_PATH = 'M48 230C48 258 56 275 72 276 88 275 96 258 96 230z'
const SIP_LEVELS_PX = [0, 14, 29, 50] as const
const SIP_TILT_DEGREES = 9
const SIP_S = 0.9
const STEAM_PERIOD_S = 5.5
const STEAM_SPIRAL_PATH = 'M0 0C-7-8 8-14 3-26C-1-36-15-33-14-24C-13-16-2-17-3-24C-4-28-9-28-9-24'
const STEAM_SPIRALS = [
  { position: 'translate(66 216)', delay: 0 },
  { position: 'translate(78 216) scale(-0.8 0.8)', delay: STEAM_PERIOD_S / 2 },
] as const

interface GlassCoffeeProps {
  shouldReduceMotion: boolean
}

export function GlassCoffee({ shouldReduceMotion }: GlassCoffeeProps): React.JSX.Element {
  const insideGlassId = useId()
  const [taps, setTaps] = useState(0)
  const level = SIP_LEVELS_PX[taps % SIP_LEVELS_PX.length] ?? 0
  const isEmpty = level === SIP_LEVELS_PX.at(-1)
  return (
    <g>
      <rect x="30" y="286" width="84" height="8" rx="4" className="fill-parcel-right" />
      <g
        data-gift-object="coffee"
        className="transition-[filter] motion-safe:cursor-pointer motion-safe:hover:brightness-110"
        onClick={() => {
          setTaps((count) => count + 1)
        }}
      >
        <RockOnChange trigger={taps} degrees={SIP_TILT_DEGREES}>
          <clipPath id={insideGlassId}>
            <path d={COFFEE_PATH} />
          </clipPath>
          <path d={GLASS_PATH} className="fill-tint-sky/40" />
          <g clipPath={`url(#${insideGlassId})`}>
            <motion.g
              initial={false}
              animate={{ y: level }}
              transition={{ duration: SIP_S, ease: 'easeInOut' }}
            >
              <rect x="44" y="236" width="56" height="42" className="fill-parcel-edge" />
              <rect x="44" y="230" width="56" height="12" className="fill-gift-ribbon" />
            </motion.g>
          </g>
        </RockOnChange>
      </g>
      <motion.g
        initial={false}
        animate={{ opacity: isEmpty ? 0 : 1 }}
        transition={{ duration: SIP_S }}
        className="pointer-events-none"
      >
        <Steam
          key={shouldReduceMotion ? 'still' : 'rising'}
          shouldReduceMotion={shouldReduceMotion}
        />
      </motion.g>
    </g>
  )
}

function Steam({ shouldReduceMotion }: GlassCoffeeProps): React.JSX.Element {
  return (
    <g fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-muted-foreground/30">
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
