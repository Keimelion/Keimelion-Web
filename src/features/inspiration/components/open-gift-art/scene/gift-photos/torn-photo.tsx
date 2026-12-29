import { motion } from 'motion/react'
import { useId } from 'react'
import { useShouldReduceMotion } from '@/lib/motion'
import type { GiftContents } from '../../round/pick-gift-contents'
import type { TapCounts } from '../../round/tap-counts'
import { PhotoCard } from './photo-card'

const TEAR_S = 1.1
const TEAR_TIMES = [0, 0.12, 0.24, 0.45, 1]
const TORN_HALVES = [
  { path: 'M-30-60H3L-3-44 4-33-4-21 3-9-1 6H-30z', direction: -1 },
  { path: 'M30-60H3L-3-44 4-33-4-21 3-9-1 6H30z', direction: 1 },
] as const
const PAPER_SCRAPS = [
  { x: -24, y: -66, degrees: -160 },
  { x: -10, y: -82, degrees: 120 },
  { x: 8, y: -74, degrees: -90 },
  { x: 22, y: -62, degrees: 200 },
  { x: 2, y: -58, degrees: 60 },
] as const

interface TornPhotoProps {
  counts: TapCounts
  contents: GiftContents
}

export function TornPhoto({ counts, contents }: TornPhotoProps): React.JSX.Element | null {
  const tearId = useId()
  const shouldReduceMotion = useShouldReduceMotion()
  if (shouldReduceMotion) return null
  return (
    <>
      {TORN_HALVES.map(({ path, direction }) => (
        <motion.g
          key={path}
          animate={{
            x: [0, direction * -1.5, direction * 1.5, direction * 9, direction * 30],
            y: [0, 0, 0, -12, 34],
            rotate: [0, 0, 0, direction * 10, direction * 65],
            opacity: [1, 1, 1, 1, 0],
          }}
          transition={{ duration: TEAR_S, times: TEAR_TIMES, ease: 'easeInOut' }}
        >
          <clipPath id={`${tearId}${String(direction)}`}>
            <path d={path} />
          </clipPath>
          <g clipPath={`url(#${tearId}${String(direction)})`}>
            <PhotoCard counts={counts} contents={contents} isDeveloping={false} />
          </g>
        </motion.g>
      ))}
      {PAPER_SCRAPS.map(({ x, y, degrees }) => (
        <motion.path
          key={x}
          d="M-2.5-2L2-2.5 3 1.5-1.5 2.5z"
          strokeWidth="0.5"
          className="fill-gift-ribbon stroke-footer/25"
          initial={{ x: 0, y: -28, opacity: 0 }}
          animate={{
            x: [0, 0, x * 0.7, x * 1.4],
            y: [-28, -28, y, 4],
            rotate: [0, 0, degrees / 2, degrees],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: TEAR_S, times: [0, 0.24, 0.5, 1], ease: 'easeInOut' }}
        />
      ))}
    </>
  )
}
