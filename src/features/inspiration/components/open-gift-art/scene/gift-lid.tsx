import { motion } from 'motion/react'
import type { MotionPreset } from '@/lib/motion'

const LID_ON_FLOOR = { x: 140, y: 82, rotate: 0 } as const
const LID_FLIGHT: MotionPreset = {
  initial: { x: 0, y: 0, rotate: 0 },
  animate: {
    x: [0, 0, 80, LID_ON_FLOOR.x, LID_ON_FLOOR.x, LID_ON_FLOOR.x],
    y: [0, 4, -95, LID_ON_FLOOR.y, LID_ON_FLOOR.y - 9, LID_ON_FLOOR.y],
    rotate: [0, 0, 20, 0, -3, LID_ON_FLOOR.rotate],
  },
  transition: {
    duration: 1.2,
    delay: 1.75,
    times: [0, 0.12, 0.45, 0.78, 0.89, 1],
    ease: ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'],
  },
}
const LID_CLOSING: MotionPreset = {
  animate: {
    x: [LID_ON_FLOOR.x, 80, 0, 0, 0],
    y: [LID_ON_FLOOR.y, -95, 4, -5, 0],
    rotate: [0, 20, 0, 0, 0],
  },
  transition: { duration: 1, delay: 0.65, times: [0, 0.45, 0.8, 0.9, 1], ease: 'easeInOut' },
}
const LID_OPENED: MotionPreset = { initial: false, animate: LID_ON_FLOOR }

interface GiftLidProps {
  paperId: string
  rimClassName: string
  isClosing: boolean
  shouldReduceMotion: boolean
}

export function GiftLid({
  paperId,
  rimClassName,
  isClosing,
  shouldReduceMotion,
}: GiftLidProps): React.JSX.Element {
  return (
    <motion.g
      {...(shouldReduceMotion ? LID_OPENED : LID_FLIGHT)}
      {...(isClosing ? LID_CLOSING : {})}
    >
      <rect x="120" y="178" width="180" height="28" rx="6" fill={`url(#${paperId})`} />
      <rect
        x="120"
        y="201"
        width="180"
        height="5"
        rx="2.5"
        fill="currentColor"
        className={rimClassName}
      />
    </motion.g>
  )
}
