import { motion } from 'motion/react'
import { useId } from 'react'
import type { GiftObjectProps } from './gift-object-props'

const UNROLL = { duration: 1.1, ease: 'easeInOut' } as const
const LEFT_EDGE = -34
const TOP = -160
const HEIGHT = 200
const ROLLED = { edge: -5, width: 9, roll: 0, rollScale: 1 }
const UNROLLED = { edge: LEFT_EDGE, width: 68, roll: 31, rollScale: 0.45 }
const FRINGE_ROWS = Array.from({ length: 20 }, (_, row) => TOP + 5 + row * 10)
const DIAMOND_ROWS = [-134, -96, -58, -20] as const

export function Rug({ taps }: GiftObjectProps): React.JSX.Element {
  const visibleId = useId()
  const { edge, width, roll, rollScale } = taps % 2 === 1 ? UNROLLED : ROLLED
  return (
    <g>
      <clipPath id={visibleId}>
        <motion.rect
          initial={false}
          animate={{ width }}
          transition={UNROLL}
          x={LEFT_EDGE - 6}
          y={TOP}
          height={HEIGHT}
        />
      </clipPath>
      <motion.g initial={false} animate={{ x: edge - LEFT_EDGE }} transition={UNROLL}>
        <g clipPath={`url(#${visibleId})`}>
          <path
            d={FRINGE_ROWS.map((y) => `M${String(LEFT_EDGE - 5)} ${String(y)}h8`).join('')}
            strokeWidth="3"
            strokeLinecap="round"
            className="stroke-gift-ribbon"
          />
          <rect x={LEFT_EDGE} y={TOP} width="68" height={HEIGHT} className="fill-brand" />
          <path
            d={`M-28 ${String(TOP + 7)}h56v${String(HEIGHT)}h-56z`}
            fill="none"
            strokeWidth="3"
            className="stroke-tint-mustard"
          />
          {DIAMOND_ROWS.map((y) => (
            <g key={y} transform={`translate(0 ${String(y)}) scale(0.72 1)`}>
              <path d="M0-17l22 17L0 17-22 0z" className="fill-tint-mustard" />
              <path d="M0-9L12 0 0 9-12 0z" className="fill-tint-sky" />
              <path d="M-33-8l6 8-6 8zM33-8l-6 8 6 8z" className="fill-gift-ribbon" />
            </g>
          ))}
        </g>
      </motion.g>
      <motion.g initial={false} animate={{ x: roll }} transition={UNROLL}>
        <motion.g initial={false} animate={{ scaleX: rollScale }} transition={UNROLL}>
          <rect x="-14" y={TOP} width="28" height={HEIGHT} className="fill-brand-deep" />
          <rect x="-14" y={TOP} width="8" height={HEIGHT} className="fill-brand" />
          <ellipse cy={TOP} rx="14" ry="6" className="fill-tint-mustard" />
          <path
            d={`M8 ${String(TOP)}c0 3-14 4-14 0s10-3 10 0-6 1-5 0`}
            fill="none"
            strokeWidth="1.8"
            className="stroke-brand-deep"
          />
        </motion.g>
      </motion.g>
    </g>
  )
}
