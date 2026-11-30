'use client'

import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge } from '@/components/shared/paper-edge'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { flip, useShouldReduceMotion } from '@/lib/motion'
import {
  getOccasionPaper,
  OCCASION_PAPER_CLASS_NAMES,
  OccasionSlugs,
} from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface FlapFace {
  slug: OccasionSlug
  questionId: MessageId
}

const FINAL_FACE: FlapFace = {
  slug: OccasionSlugs.WEDDING,
  questionId: 'lists.first_visit.wedding',
}

const FLAP_FACES: readonly FlapFace[] = [
  { slug: OccasionSlugs.BIRTH, questionId: 'lists.first_visit.birth' },
  { slug: OccasionSlugs.FIRST_HOME, questionId: 'lists.first_visit.first_home' },
  { slug: OccasionSlugs.BIRTHDAY, questionId: 'lists.first_visit.birthday' },
  { slug: OccasionSlugs.OTHER, questionId: 'lists.first_visit.other' },
  FINAL_FACE,
]

const LAST_FACE_POSITION = FLAP_FACES.length - 1
const FLAP_STEP_MS = 1400

export function FirstVisitFlip(): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const facePosition = useFlapPosition(shouldReduceMotion)
  const { slug, questionId } = FLAP_FACES[facePosition] ?? FINAL_FACE
  const paper = getOccasionPaper(slug)
  return (
    <div aria-hidden="true" className="perspective-[600px]">
      <motion.div
        key={slug}
        {...(shouldReduceMotion ? {} : flip)}
        className={cn(
          'relative flex h-[150px] w-[180px] -rotate-3 flex-col items-center justify-center gap-3 overflow-hidden rounded-card pb-4 text-ink shadow-card',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
        )}
      >
        <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-12" />
        <p className="font-hand text-[22px] leading-none font-semibold text-hand-on-paper">
          {t(questionId)}
        </p>
        <PaperEdge occasionSlug={slug} />
      </motion.div>
    </div>
  )
}

function useFlapPosition(shouldReduceMotion: boolean): number {
  const [position, setPosition] = useState(0)

  useEffect(() => {
    if (shouldReduceMotion || position >= LAST_FACE_POSITION) return
    const timeoutId = window.setTimeout(() => {
      setPosition(position + 1)
    }, FLAP_STEP_MS)
    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [position, shouldReduceMotion])

  return shouldReduceMotion ? LAST_FACE_POSITION : position
}
