import { motion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { GiftObjectProps } from './gift-object-props'
import { PlayOnce } from './play-once'
import { useIsStill } from './still-context'

const SKIN_COLORS = [
  'text-tint-mint',
  'text-tint-sky',
  'text-tint-lilac',
  'text-tint-rose',
  'text-tint-mustard',
] as const
const CATCH_S = 1.5
const CATCH_TIMES = [0, 0.32, 0.4, 0.5, 0.7, 1]
const MOUTH = { x: 48, y: -70 } as const
const PREY = { x: 74, y: -112 } as const
const TONGUE_LENGTH = Math.hypot(PREY.x - MOUTH.x, PREY.y - MOUTH.y)
const TONGUE_DEGREES = (Math.atan2(PREY.y - MOUTH.y, PREY.x - MOUTH.x) * 180) / Math.PI
const STAR_PATH = 'M0-9l2.5 6.5L9 0 2.5 2.5 0 9l-2.5-6.5L-9 0l6.5-2.5z'
const HOP = {
  y: [0, 4, -18, 0, -5, 0],
  transition: { duration: 0.8 },
}
const LOOK_AT_PREY = {
  x: [0, 3.5, 3.5, 0],
  y: [0, -3.5, -3.5, 0],
  transition: { duration: CATCH_S, times: [0, 0.15, 0.6, 1] },
}
const BLINK = {
  scaleY: [1, 0.1, 0.1, 1, 0.1, 1],
  transition: { duration: 0.8, delay: 0.1 },
}

export function Chameleon({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const skinColor = SKIN_COLORS[(taps + nudges.wind) % SKIN_COLORS.length]
  return (
    <PlayOnce taps={nudges.bounce} animation={HOP}>
      <g className={cn('transition-colors duration-700', skinColor)}>
        <path
          d="M-24 14C-58 8-66-24-48-38-32-50-16-32-28-22-36-16-44-24-38-30"
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path d="M-34 32C-42-18-24-54 4-60L32-46C38-16 34 8 32 32z" fill="currentColor" />
        <path
          d="M-22-22C-14-12-14 0-20 12M-6-36C2-22 2-4-4 12M12-40C18-26 18-6 14 12"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-gift-ribbon/45"
        />
        <path
          d="M-16-60C-22-92-6-112 8-118 14-104 28-96 42-88 56-80 56-64 44-58 28-50 0-46-16-60z"
          fill="currentColor"
        />
        <path
          d="M-10-72C-12-90-4-102 6-108"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-gift-ribbon/45"
        />
        <path
          d="M50-70C40-64 28-61 18-62"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="stroke-footer"
        />
        <circle cx="16" cy="-80" r="13" className="fill-gift-ribbon/45" />
        <PlayOnce taps={nudges.flash} animation={BLINK} originY={0.5}>
          <circle cx="16" cy="-80" r="9" className="fill-gift-ribbon" />
          <PlayOnce taps={taps} animation={LOOK_AT_PREY}>
            <circle cx="17" cy="-80" r="4.5" className="fill-footer" />
          </PlayOnce>
        </PlayOnce>
      </g>
      <StarCatch key={taps} taps={taps} />
    </PlayOnce>
  )
}

interface StarCatchProps {
  taps: number
}

function StarCatch({ taps }: StarCatchProps): React.JSX.Element | null {
  const isStill = useIsStill()
  if (taps === 0 || isStill) return null
  return (
    <g className="pointer-events-none">
      <g
        transform={`translate(${String(MOUTH.x)} ${String(MOUTH.y)}) rotate(${String(TONGUE_DEGREES)})`}
      >
        <motion.rect
          y="-2.5"
          width={TONGUE_LENGTH}
          height="5"
          rx="2.5"
          className="fill-brand"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: [0, 0, 1, 1, 0, 0] }}
          style={{ originX: 0 }}
          transition={{ duration: CATCH_S, times: CATCH_TIMES, ease: 'linear' }}
        />
      </g>
      <motion.path
        d={STAR_PATH}
        className="fill-tint-mustard"
        initial={{ x: PREY.x, y: PREY.y, scale: 0 }}
        animate={{
          x: [PREY.x, PREY.x, PREY.x, PREY.x, MOUTH.x, MOUTH.x],
          y: [PREY.y, PREY.y, PREY.y, PREY.y, MOUTH.y, MOUTH.y],
          scale: [0, 1.2, 1, 1, 0.5, 0],
        }}
        transition={{
          duration: CATCH_S,
          times: CATCH_TIMES,
          ease: 'linear',
          scale: { duration: CATCH_S, times: [0, 0.2, 0.4, 0.5, 0.69, 0.7], ease: 'linear' },
        }}
      />
    </g>
  )
}
