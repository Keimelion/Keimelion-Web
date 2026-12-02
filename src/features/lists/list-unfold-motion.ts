import { MotionDurations, MotionEasings, seq } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'

const SHAPE_POP_POSITION = 2
const EDGE_RUN_DELAY_S = 0.3
const TITLE_FADE_DELAY_S = 0.35
const TITLE_RISE_PX = 6

export const shapePop: MotionPreset = seq(SHAPE_POP_POSITION)

export const edgeRun: MotionPreset = {
  initial: { scaleX: 0, originX: 0 },
  animate: { scaleX: 1, originX: 0 },
  transition: {
    duration: MotionDurations.L,
    ease: MotionEasings.STANDARD,
    delay: EDGE_RUN_DELAY_S,
  },
}

export const titleFadeIn: MotionPreset = {
  initial: { opacity: 0, y: TITLE_RISE_PX },
  animate: { opacity: 1, y: 0 },
  transition: { duration: MotionDurations.M, ease: 'easeOut', delay: TITLE_FADE_DELAY_S },
}

export function whenUnfolding(isUnfolding: boolean, preset: MotionPreset): MotionPreset {
  return isUnfolding ? preset : {}
}
