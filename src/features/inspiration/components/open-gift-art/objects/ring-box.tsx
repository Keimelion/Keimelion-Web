import { motion } from 'motion/react'
import { MotionDurations, MotionEasings } from '@/lib/motion'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import type { GiftObjectProps } from './gift-object-props'

const SPARKLE_PATH = 'M0-7l1.8 5.2L7 0 1.8 1.8 0 7l-1.8-5.2L-7 0l5.2-1.8z'
const SPARKLES: readonly RisingGlyph[] = [
  { x: 0, y: -54, className: 'fill-tint-mustard' },
  { x: -18, y: -44, className: 'fill-gift-ribbon' },
  { x: 18, y: -46, className: 'fill-tint-mustard' },
]
const OPENING = { duration: MotionDurations.L, ease: MotionEasings.SPRING } as const
const CLOSED = { lidY: 0, insideScale: 0, ringY: 26 }
const OPEN = { lidY: -22, insideScale: 1, ringY: 0 }

export function RingBox({ taps }: GiftObjectProps): React.JSX.Element {
  const isOpen = taps % 2 === 1
  const { lidY, insideScale, ringY } = isOpen ? OPEN : CLOSED
  return (
    <g>
      <motion.g initial={false} animate={{ y: lidY }} transition={OPENING}>
        <path d="M-27 8v-36a16 16 0 0 1 16-16h22a16 16 0 0 1 16 16V8z" className="fill-brand" />
        <motion.path
          d="M-21 6v-32a12 12 0 0 1 12-12H9a12 12 0 0 1 12 12V6z"
          style={{ originY: 1 }}
          initial={false}
          animate={{ scaleY: insideScale }}
          transition={OPENING}
          className="fill-gift-ribbon"
        />
      </motion.g>
      <motion.g initial={false} animate={{ y: ringY, opacity: insideScale }} transition={OPENING}>
        <circle cy="-24" r="10" fill="none" strokeWidth="4" className="stroke-tint-mustard" />
        <path d="M-8-42h16l5 6-13 11-13-11z" className="fill-tint-sky" />
        <path d="M-4-42h8l3 6-7 11-7-11z" className="fill-gift-ribbon/60" />
      </motion.g>
      <rect x="-27" y="-19" width="54" height="34" rx="4" className="fill-brand" />
      <rect x="-27" y="-19" width="54" height="6" rx="3" className="fill-brand-deep" />
      <circle cy="-9" r="3.5" className="fill-tint-mustard" />
      {isOpen ? <RisingGlyphs taps={taps} path={SPARKLE_PATH} glyphs={SPARKLES} /> : null}
    </g>
  )
}
