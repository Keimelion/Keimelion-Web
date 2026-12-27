import { motion } from 'motion/react'
import { UntyingBowGlyph } from '@/components/shared/tying-bow'
import { MotionDurations, MotionEasings } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'

const UNTIE_DELAY_S = 0.6
const UNTIE_PACE = 1.5
const RIBBON_FALL: MotionPreset = {
  initial: { scaleY: 1 },
  animate: { scaleY: 0 },
  style: { originY: 1 },
  transition: { duration: MotionDurations.M, delay: 1.4, ease: MotionEasings.ACCELERATE },
}

export function RibbonAndBow(): React.JSX.Element {
  return (
    <g className="pointer-events-none">
      <motion.rect
        {...RIBBON_FALL}
        x="198"
        y="178"
        width="24"
        height="110"
        className="fill-gift-ribbon"
      />
      <g transform="translate(210 176) scale(.9) translate(-50 -44)" className="text-brand">
        <UntyingBowGlyph delay={UNTIE_DELAY_S} pace={UNTIE_PACE} />
      </g>
    </g>
  )
}
