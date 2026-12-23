'use client'

import { motion } from 'motion/react'
import { useId, useState } from 'react'
import { UntyingBowGlyph } from '@/components/shared/tying-bow'
import { GiftPaperPattern } from '@/components/shared/wrapped-gift/gift-paper-pattern'
import { MotionDurations, MotionEasings, land, pageIn, useShouldReduceMotion } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { pickRandomGiftWrap } from '@/lib/occasions/random-gift-wrap'
import type { GiftWrap } from '@/lib/occasions/random-gift-wrap'
import { useIsHydrated } from '@/lib/use-is-hydrated'
import { Confetti } from './confetti'
import { GlassCoffee } from './glass-coffee'
import { GIFT_OBJECTS } from './gift-objects'
import { pickGiftContents } from './pick-gift-contents'
import type { GiftContents } from './pick-gift-contents'

const ART_VIEW_BOX = '0 0 450 300'
const PAPER_SCALE = 1.4
const HIDDEN_IN_BOX_PX = 195
const OBJECTS_START_S = 2.05
const UNTIE_DELAY_S = 0.6
const UNTIE_PACE = 1.5
const OBJECT_STEP_S = 0.1
const TALL_SLOTS = ['translate(164 206) rotate(-9)', 'translate(258 206) rotate(7)'] as const
const MAIN_SLOTS = ['translate(210 206)'] as const
const SMALL_SLOTS = ['translate(157 206) rotate(-6)', 'translate(264 206) rotate(6)'] as const

const FALLBACK_WRAP: GiftWrap = { paper: OccasionPapers.ROSE, pattern: GiftPatterns.DOTS }
const BACKDROP_PAPERS: Readonly<Record<OccasionPaper, OccasionPaper>> = {
  [OccasionPapers.LILAC]: OccasionPapers.MINT,
  [OccasionPapers.ROSE]: OccasionPapers.LILAC,
  [OccasionPapers.SKY]: OccasionPapers.ROSE,
  [OccasionPapers.MUSTARD]: OccasionPapers.SKY,
  [OccasionPapers.MINT]: OccasionPapers.LILAC,
}

const GIFT_LANDING: MotionPreset = {
  ...land,
  initial: { opacity: 0, y: -36, scaleX: 0.96, scaleY: 0.96 },
}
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
const LID_OPENED: MotionPreset = { initial: false, animate: LID_ON_FLOOR }
const RIBBON_FALL: MotionPreset = {
  initial: { scaleY: 1 },
  animate: { scaleY: 0 },
  style: { originY: 1 },
  transition: { duration: MotionDurations.M, delay: 1.4, ease: MotionEasings.ACCELERATE },
}

interface OpenGiftArtProps {
  className: string
}

export function OpenGiftArt({ className }: OpenGiftArtProps): React.JSX.Element {
  const isHydrated = useIsHydrated()
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <svg aria-hidden="true" viewBox={ART_VIEW_BOX} className={className}>
      {isHydrated ? (
        <RandomGift
          key={shouldReduceMotion ? 'opened' : 'opening'}
          shouldReduceMotion={shouldReduceMotion}
        />
      ) : null}
      <GlassCoffee shouldReduceMotion={shouldReduceMotion} />
      <Confetti shouldReduceMotion={shouldReduceMotion} />
    </svg>
  )
}

interface RandomGiftProps {
  shouldReduceMotion: boolean
}

function RandomGift({ shouldReduceMotion }: RandomGiftProps): React.JSX.Element {
  const paperId = useId()
  const aboveBoxId = useId()
  const [{ paper, pattern }] = useState(() => pickRandomGiftWrap(FALLBACK_WRAP))
  const [contents] = useState(pickGiftContents)
  const rimClassName = OCCASION_PAPER_CLASS_NAMES[paper].tint
  return (
    <>
      <defs>
        <GiftPaperPattern id={paperId} pattern={pattern} paper={paper} scale={PAPER_SCALE} />
        <clipPath id={aboveBoxId}>
          <rect x="0" y="-40" width="450" height="248" />
        </clipPath>
      </defs>
      <motion.path
        {...(shouldReduceMotion ? {} : pageIn)}
        d="M85 276V142a125 125 0 0 1 250 0v134a18 18 0 0 1-18 18H103a18 18 0 0 1-18-18z"
        className={OCCASION_PAPER_CLASS_NAMES[BACKDROP_PAPERS[paper]].paperFill}
      />
      <motion.g {...(shouldReduceMotion ? {} : GIFT_LANDING)}>
        <g clipPath={`url(#${aboveBoxId})`}>
          <GiftObjects contents={contents} shouldReduceMotion={shouldReduceMotion} />
        </g>
        <Lid
          paperId={paperId}
          rimClassName={rimClassName}
          shouldReduceMotion={shouldReduceMotion}
        />
        <GiftBox paperId={paperId} rimClassName={rimClassName} />
        {shouldReduceMotion ? null : <RibbonAndBow />}
      </motion.g>
    </>
  )
}

interface GiftObjectsProps {
  contents: GiftContents
  shouldReduceMotion: boolean
}

function GiftObjects({ contents, shouldReduceMotion }: GiftObjectsProps): React.JSX.Element {
  return (
    <>
      {placeObjects(contents).map(({ name, slot }, order) => {
        const GiftObject = GIFT_OBJECTS[name]
        return (
          <g key={name} transform={slot}>
            <motion.g
              initial={shouldReduceMotion ? false : { y: HIDDEN_IN_BOX_PX }}
              animate={{ y: 0 }}
              transition={{
                duration: MotionDurations.L,
                ease: MotionEasings.SPRING,
                delay: OBJECTS_START_S + order * OBJECT_STEP_S,
              }}
            >
              <GiftObject />
            </motion.g>
          </g>
        )
      })}
    </>
  )
}

interface PlacedObject {
  name: keyof typeof GIFT_OBJECTS
  slot: string | undefined
}

function placeObjects({ tall, main, small }: GiftContents): PlacedObject[] {
  return [
    ...tall.map((name, index) => ({ name, slot: TALL_SLOTS[index] })),
    ...main.map((name, index) => ({ name, slot: MAIN_SLOTS[index] })),
    ...small.map((name, index) => ({ name, slot: SMALL_SLOTS[index] })),
  ]
}

interface GiftBoxProps {
  paperId: string
  rimClassName: string
}

function GiftBox({ paperId, rimClassName }: GiftBoxProps): React.JSX.Element {
  return (
    <g>
      <path
        d="M128 206h164v72a10 10 0 0 1-10 10H138a10 10 0 0 1-10-10z"
        fill={`url(#${paperId})`}
      />
      <rect x="128" y="206" width="164" height="5" fill="currentColor" className={rimClassName} />
    </g>
  )
}

interface LidProps {
  paperId: string
  rimClassName: string
  shouldReduceMotion: boolean
}

function Lid({ paperId, rimClassName, shouldReduceMotion }: LidProps): React.JSX.Element {
  return (
    <motion.g {...(shouldReduceMotion ? LID_OPENED : LID_FLIGHT)}>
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

function RibbonAndBow(): React.JSX.Element {
  return (
    <g>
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
