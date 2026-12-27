import { motion } from 'motion/react'
import { PlayOnce } from '../effects/play-once'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const RECOIL = {
  y: [0, 6, -3, 0],
  scaleY: [1, 0.84, 1.06, 1],
  transition: { duration: 0.6 },
}
const PIECE_S = 1.7
const PIECES = [
  { x: -44, height: -62, spin: 300, delay: 0, className: 'fill-brand' },
  { x: -28, height: -88, spin: -260, delay: 0.04, className: 'fill-tint-sky' },
  { x: -10, height: -104, spin: 340, delay: 0.02, className: 'fill-tint-mustard' },
  { x: 8, height: -110, spin: -300, delay: 0.07, className: 'fill-tint-mint' },
  { x: 26, height: -92, spin: 280, delay: 0.03, className: 'fill-tint-lilac' },
  { x: 44, height: -68, spin: -320, delay: 0.06, className: 'fill-brand' },
  { x: -36, height: -40, spin: 240, delay: 0.1, className: 'fill-tint-mint' },
  { x: 36, height: -44, spin: -240, delay: 0.09, className: 'fill-tint-mustard' },
  { x: 16, height: -72, spin: 260, delay: 0.12, className: 'fill-tint-sky' },
  { x: -18, height: -70, spin: -280, delay: 0.11, className: 'fill-tint-lilac' },
] as const

export function PartyPopper({ taps }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  return (
    <g>
      {taps > 0 && !isStill ? (
        <g key={taps} transform="translate(0 -48)" className="pointer-events-none">
          {PIECES.map(({ x, height, spin, delay, className }) => (
            <motion.rect
              key={x}
              x="-4"
              y="-3"
              width="8"
              height="6"
              rx="1.5"
              className={className}
              initial={{ opacity: 0 }}
              animate={{
                x: [0, x * 0.8, x * 1.25],
                y: [0, height, height + 90],
                rotate: [0, spin / 2, spin],
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: PIECE_S,
                delay,
                times: [0, 0.3, 1],
                ease: ['easeOut', 'easeIn'],
              }}
            />
          ))}
        </g>
      ) : null}
      <PlayOnce taps={taps} animation={RECOIL}>
        <path d="M-24-50h48L6 30H-6z" className="fill-tint-lilac" />
        <path d="M-20-34l37-6-4 14-28 5zM-13-6l22-4-3 13-6 1z" className="fill-tint-mustard" />
        <ellipse cy="-50" rx="24" ry="7" className="fill-footer" />
        <path
          d="M-12-50c-3-9 3-13 0-21M1-50c4-8-2-14 3-22M13-50c0-7 7-8 7-16"
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="stroke-brand"
        />
      </PlayOnce>
    </g>
  )
}
