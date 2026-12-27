import { motion } from 'motion/react'
import { useId } from 'react'
import { RetroTv } from '@/features/browse/components/category-objects'
import { HEART_PATH } from '../effects/glyph-paths'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'
import { ShelfFrame } from './shelf-frame'

const STATIC_LINES = [0, 1, 2, 3, 4, 5, 6] as const
const STATIC_LINE_STEP_PX = 7
const THUMP = { rotate: [0, -3, 2, -1, 0], transition: { duration: 0.5 } }
const STATIC = {
  opacity: [0, 1, 1, 0],
  y: [0, -5, 4, -3, 5, 0],
  transition: { duration: 0.55 },
}
const CHANNELS = [
  null,
  <g key="sunset">
    <rect x="22" y="49" width="54" height="44" className="fill-tint-rose" />
    <circle cx="49" cy="76" r="13" className="fill-tint-mustard" />
    <path d="M22 78q7-5 13.5 0t13.5 0 13.5 0 13.5 0v15H22z" className="fill-tint-sky" />
  </g>,
  <g key="heart">
    <rect x="22" y="49" width="54" height="44" className="fill-tint-rose" />
    <path d={HEART_PATH} transform="translate(49 75) scale(1.4)" className="fill-brand" />
  </g>,
  <g key="fish">
    <rect x="22" y="49" width="54" height="44" className="fill-tint-sky" />
    <path d="M32 71c8-12 22-12 28 0l9-7v14l-9-7c-6 12-20 12-28 0z" className="fill-tint-mustard" />
    <circle cx="40" cy="69" r="2.2" className="fill-footer" />
  </g>,
] as const

export function ZappingTv({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const screenId = useId()
  const isStill = useIsStill()
  return (
    <PlayOnce taps={taps + nudges.bounce} animation={THUMP}>
      <ShelfFrame size={118} bottom={12}>
        <RetroTv />
        <clipPath id={screenId}>
          <rect x="22" y="49" width="54" height="44" rx="9" />
        </clipPath>
        <g clipPath={`url(#${screenId})`}>
          {CHANNELS[taps % CHANNELS.length]}
          {taps > 0 && !isStill ? (
            <motion.g key={taps} initial={{ opacity: 1 }} animate={STATIC}>
              <rect x="22" y="42" width="54" height="58" className="fill-footer" />
              {STATIC_LINES.map((line) => (
                <path
                  key={line}
                  d={`M22 ${String(48 + line * STATIC_LINE_STEP_PX)}h54`}
                  strokeWidth="2.5"
                  strokeDasharray={`${String(4 + line)} 3 9 5`}
                  className="stroke-gift-ribbon"
                />
              ))}
            </motion.g>
          ) : null}
        </g>
      </ShelfFrame>
    </PlayOnce>
  )
}
