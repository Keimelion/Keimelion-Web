import type { MotionProps } from 'motion/react'
import { MotionDurations, MotionEasings } from './motion-tokens'

export type MotionPreset = Pick<
  MotionProps,
  'initial' | 'animate' | 'exit' | 'transition' | 'whileTap' | 'style'
>

const LAND_DROP_PX = -36
const LAND_SETTLE_PX = 4
const LAND_SQUASH_TIME = 0.6
const LAND_DURATION_S = 0.5
const GLOW_DURATION_S = 1
const TOAST_RISE_PX = 30
const TOAST_LEAVE_PX = 16
const PRESS_SCALE = 0.94
const FLIP_PERSPECTIVE_PX = 200
const UNFOLD_SCALE_Y = 0.6
const SEQ_STEP_S = 0.12
const WIGGLE_DEGREES = 10
const WIGGLE_ORIGIN_Y = 0.6
const SHAKE_PX = 6
const SHAKE_SETTLE_PX = 3
const BOB_PX = -6
const BOB_PERIOD_S = 3
const ENVELOPE_DURATION_S = 1.3
const ENVELOPE_CARD_SCALE = 0.82
const ENVELOPE_CARD_DEGREES = 3.2
const ENVELOPE_TEAR_ORIGIN_Y = 0.16
const ENVELOPE_LAYERS = { CARD_INSIDE: 2, CARD_OUTSIDE: 5 } as const
const ENVELOPE_TIMES = { TEARING: 0.12, TORN: 0.36, STRIP_GONE: 0.5, CARD_OUT: 0.66 } as const
const ENVELOPE_SLIDE_TIMES = [0, ENVELOPE_TIMES.TORN, ENVELOPE_TIMES.CARD_OUT, 1]

const ROW_EXIT_DURATION_S = 0.25
const STAMP_START_SCALE = 1.8
const STAMP_DELAY_S = 0.5

export const land: MotionPreset = {
  initial: { opacity: 0, y: LAND_DROP_PX, scale: 0.96 },
  animate: {
    opacity: [0, 1, 1],
    y: [LAND_DROP_PX, LAND_SETTLE_PX, 0],
    scaleX: [0.96, 1.02, 1],
    scaleY: [0.96, 0.97, 1],
  },
  transition: {
    duration: LAND_DURATION_S,
    times: [0, LAND_SQUASH_TIME, 1],
    ease: MotionEasings.SPRING,
  },
}

export const landGlow: MotionPreset = {
  initial: { opacity: 0 },
  animate: { opacity: [0, 0, 1, 0] },
  transition: { duration: GLOW_DURATION_S, times: [0, 0.25, 0.4, 1], ease: 'easeInOut' },
}

export const notificationIn: MotionPreset = {
  initial: { opacity: 0, y: TOAST_RISE_PX, scale: 0.9 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: TOAST_LEAVE_PX, transition: { duration: MotionDurations.S } },
  transition: { duration: MotionDurations.M, ease: MotionEasings.SPRING },
}

export const sheetUp: MotionPreset = {
  initial: { y: '100%' },
  animate: { y: 0, transition: { duration: MotionDurations.M, ease: MotionEasings.SHEET } },
  exit: { y: '100%', transition: { duration: MotionDurations.S, ease: MotionEasings.STANDARD } },
}

export const scrim: MotionPreset = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: MotionDurations.S, ease: MotionEasings.STANDARD },
}

export const press: MotionPreset = {
  whileTap: { scale: PRESS_SCALE },
  transition: { duration: MotionDurations.XS, ease: MotionEasings.SPRING },
}

export const flip: MotionPreset = {
  initial: { rotateX: -90, transformPerspective: FLIP_PERSPECTIVE_PX },
  animate: { rotateX: 0, transformPerspective: FLIP_PERSPECTIVE_PX },
  transition: { duration: MotionDurations.L, ease: MotionEasings.FLIP },
}

const FLAP_TURN = {
  initial: { rotateX: 0, transformPerspective: FLIP_PERSPECTIVE_PX },
  animate: { rotateX: -180, transformPerspective: FLIP_PERSPECTIVE_PX },
} as const satisfies MotionPreset

export const flapFall: MotionPreset = {
  ...FLAP_TURN,
  transition: { duration: MotionDurations.FLAP, ease: 'linear' },
}

export const flapLand: MotionPreset = {
  ...FLAP_TURN,
  transition: { duration: MotionDurations.S, ease: MotionEasings.STANDARD },
}

export const unfold: MotionPreset = {
  initial: { opacity: 0, scaleY: UNFOLD_SCALE_Y, originY: 0 },
  animate: { opacity: 1, scaleY: 1, originY: 0 },
  transition: { duration: MotionDurations.L, ease: MotionEasings.SOFT_OUT },
}

export const foldAway: MotionPreset = {
  exit: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: MotionDurations.L, ease: MotionEasings.STANDARD },
      opacity: { duration: MotionDurations.S, ease: MotionEasings.STANDARD },
    },
  },
}

export function seq(position: number): MotionPreset {
  return {
    initial: { scale: 0 },
    animate: { scale: 1 },
    transition: {
      duration: MotionDurations.M,
      ease: MotionEasings.POP,
      delay: position * SEQ_STEP_S,
    },
  }
}

export const wiggle: MotionPreset = {
  style: { originY: WIGGLE_ORIGIN_Y },
  animate: {
    rotate: [0, -WIGGLE_DEGREES, WIGGLE_DEGREES, -WIGGLE_DEGREES, WIGGLE_DEGREES, 0],
  },
  transition: { duration: MotionDurations.GIFT, ease: 'easeInOut' },
}

export const shake: MotionPreset = {
  animate: { x: [0, -SHAKE_PX, SHAKE_PX, -SHAKE_SETTLE_PX, SHAKE_SETTLE_PX, 0] },
  transition: { duration: MotionDurations.L, ease: MotionEasings.STANDARD },
}

export const rowExit: MotionPreset = {
  exit: {
    height: 0,
    opacity: 0,
    transition: { duration: ROW_EXIT_DURATION_S, ease: MotionEasings.STANDARD },
  },
}

export const bob: MotionPreset = {
  animate: { y: [0, BOB_PX, 0] },
  transition: { duration: BOB_PERIOD_S, ease: 'easeInOut' },
}

export const stamp: MotionPreset = {
  style: { transformBox: 'fill-box', originX: 0.5, originY: 0.5 },
  initial: { opacity: 0, scale: STAMP_START_SCALE },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: MotionDurations.M, ease: MotionEasings.POP, delay: STAMP_DELAY_S },
}

export const envelopeBody: MotionPreset = {
  initial: { y: '0%' },
  animate: { y: ['0%', '0%', '20%', '0%'] },
  transition: { duration: ENVELOPE_DURATION_S, times: ENVELOPE_SLIDE_TIMES, ease: 'easeInOut' },
}

export const envelopeStrip: MotionPreset = {
  style: { originX: 1, originY: ENVELOPE_TEAR_ORIGIN_Y },
  initial: { rotate: 0, y: '0%', opacity: 1 },
  animate: {
    rotate: [0, 0, 12, 20, 20],
    y: ['0%', '0%', '-4%', '-35%', '-35%'],
    opacity: [1, 1, 1, 0, 0],
  },
  transition: {
    duration: ENVELOPE_DURATION_S,
    times: [0, ENVELOPE_TIMES.TEARING, ENVELOPE_TIMES.TORN, ENVELOPE_TIMES.STRIP_GONE, 1],
    ease: 'easeOut',
  },
}

export const envelopeCard: MotionPreset = {
  style: { zIndex: 'var(--envelope-layer)' },
  initial: {
    y: '0%',
    scale: ENVELOPE_CARD_SCALE,
    rotate: ENVELOPE_CARD_DEGREES,
    '--envelope-layer': ENVELOPE_LAYERS.CARD_INSIDE,
  },
  animate: {
    y: ['0%', '0%', '-75%', '0%'],
    scale: [ENVELOPE_CARD_SCALE, ENVELOPE_CARD_SCALE, ENVELOPE_CARD_SCALE, 1],
    rotate: [ENVELOPE_CARD_DEGREES, ENVELOPE_CARD_DEGREES, ENVELOPE_CARD_DEGREES, 0],
    '--envelope-layer': [
      ENVELOPE_LAYERS.CARD_INSIDE,
      ENVELOPE_LAYERS.CARD_INSIDE,
      ENVELOPE_LAYERS.CARD_OUTSIDE,
      ENVELOPE_LAYERS.CARD_OUTSIDE,
    ],
  },
  transition: {
    duration: ENVELOPE_DURATION_S,
    times: ENVELOPE_SLIDE_TIMES,
    ease: 'easeInOut',
    '--envelope-layer': {
      duration: ENVELOPE_DURATION_S,
      times: [0, ENVELOPE_TIMES.CARD_OUT, ENVELOPE_TIMES.CARD_OUT, 1],
    },
  },
}

export const pageIn: MotionPreset = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: MotionDurations.M, ease: MotionEasings.SOFT_OUT },
}
