'use client'

import { motion } from 'motion/react'
import { FEEDBACK_MOOD_VALUES, FeedbackMoods } from '@/lib/feedback'
import type { FeedbackMood } from '@/lib/feedback'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { MotionEasings, MotionDurations } from '@/lib/motion'
import { cn } from '@/lib/utils'

export const MoodFaceSizes = {
  MEDIUM: 'md',
  SMALL: 'sm',
} as const

export type MoodFaceSize = (typeof MoodFaceSizes)[keyof typeof MoodFaceSizes]

interface MoodFacesProps {
  label: string
  size: MoodFaceSize
  selectedMood: FeedbackMood | null
  isDisabled: boolean
  onSelect: (mood: FeedbackMood) => void
}

const PICKED_SCALE = 1.18
const PICKED_TILT_DEGREES = -8
const UNPICKED_OPACITY = 0.45

const FACE_SIZE_CLASS_NAMES: Readonly<Record<MoodFaceSize, string>> = {
  [MoodFaceSizes.MEDIUM]: 'size-11',
  [MoodFaceSizes.SMALL]: 'size-[34px]',
}

const FACE_PAPER_CLASS_NAMES: Readonly<Record<FeedbackMood, string>> = {
  [FeedbackMoods.SAD]: 'bg-paper-rose',
  [FeedbackMoods.MEH]: 'bg-paper-mustard',
  [FeedbackMoods.HAPPY]: 'bg-paper-mint',
}

const FACE_LABEL_IDS: Readonly<Record<FeedbackMood, MessageId>> = {
  [FeedbackMoods.SAD]: 'common.mood_faces.sad',
  [FeedbackMoods.MEH]: 'common.mood_faces.meh',
  [FeedbackMoods.HAPPY]: 'common.mood_faces.happy',
}

const MOUTH_PATHS: Readonly<Record<FeedbackMood, string>> = {
  [FeedbackMoods.SAD]: 'M18 40 Q26 33 34 40',
  [FeedbackMoods.MEH]: 'M18 37 L34 37',
  [FeedbackMoods.HAPPY]: 'M17 34 Q26 44 35 34',
}

export function MoodFaces({
  label,
  size,
  selectedMood,
  isDisabled,
  onSelect,
}: MoodFacesProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div role="group" aria-label={label} className="flex shrink-0 items-center gap-2 lg:gap-3">
      {FEEDBACK_MOOD_VALUES.map((mood) => (
        <motion.button
          key={mood}
          type="button"
          aria-pressed={selectedMood === mood}
          disabled={isDisabled}
          onClick={() => {
            onSelect(mood)
          }}
          animate={resolveFaceAnimation(mood, selectedMood)}
          transition={{ duration: MotionDurations.M, ease: MotionEasings.POP }}
          className={cn(
            'touch-target inline-flex shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink transition-press outline-none hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-default disabled:hover:scale-100',
            FACE_SIZE_CLASS_NAMES[size],
            FACE_PAPER_CLASS_NAMES[mood],
          )}
        >
          <MoodFace mood={mood} />
          <span className="sr-only">{t(FACE_LABEL_IDS[mood])}</span>
        </motion.button>
      ))}
    </div>
  )
}

function resolveFaceAnimation(
  mood: FeedbackMood,
  selectedMood: FeedbackMood | null,
): { scale: number; rotate: number; opacity: number } {
  if (selectedMood === null) return { scale: 1, rotate: 0, opacity: 1 }
  if (selectedMood === mood) return { scale: PICKED_SCALE, rotate: PICKED_TILT_DEGREES, opacity: 1 }
  return { scale: 1, rotate: 0, opacity: UNPICKED_OPACITY }
}

interface MoodFaceProps {
  mood: FeedbackMood
}

function MoodFace({ mood }: MoodFaceProps): React.JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 52" className="size-full">
      <circle cx="19" cy="23" r="3" fill="currentColor" />
      <circle cx="33" cy="23" r="3" fill="currentColor" />
      <path
        d={MOUTH_PATHS[mood]}
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}
