'use client'

import { motion } from 'motion/react'
import { useCallback, useEffect, useId, useState } from 'react'
import { Confetti as ConfettiRain } from '@/components/shared/confetti'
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
import { cn } from '@/lib/utils'
import { Confetti } from './confetti'
import { GlassCoffee } from './glass-coffee'
import { GiftPhotos } from './gift-photos'
import type { PhotoSpot } from './gift-photos'
import { isLampLit } from './gift-object-props'
import type { GiftNudges, TapCounts } from './gift-object-props'
import { NightSky } from './night-sky'
import { SmallObjects, pickGiftContents } from './pick-gift-contents'
import type { GiftContents, GiftObjectName } from './pick-gift-contents'
import { LampLight } from './lamp-light'
import { getLampSlot, placeObjects } from './place-objects'
import { TappableObject } from './tappable-object'
import { useGiftRound } from './use-gift-round'

const ART_VIEW_BOX = '0 0 450 300'
const BACKDROP_PATH = 'M85 276V142a125 125 0 0 1 250 0v134a18 18 0 0 1-18 18H103a18 18 0 0 1-18-18z'
const PAPER_SCALE = 1.4
const HIDDEN_IN_BOX_PX = 195
const OBJECTS_START_S = 2.05
const UNTIE_DELAY_S = 0.6
const UNTIE_PACE = 1.5
const OBJECT_STEP_S = 0.1

const CAMERA_TOPS = [
  { x: 151, y: 152 },
  { x: 270, y: 152 },
] as const
const PHOTO_SPOTS: readonly PhotoSpot[] = [
  { x: 166, y: 297, degrees: -9 },
  { x: 236, y: 298, degrees: 8 },
  { x: 202, y: 299, degrees: -2 },
]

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
const CLOSING_MS = 2700
const SINK_STEP_S = 0.07
const CONFETTI_COUNT = 40
const CONFETTI_FALL_PX = 340
const LID_CLOSING: MotionPreset = {
  animate: {
    x: [LID_ON_FLOOR.x, 80, 0, 0, 0],
    y: [LID_ON_FLOOR.y, -95, 4, -5, 0],
    rotate: [0, 20, 0, 0, 0],
  },
  transition: { duration: 1, delay: 0.65, times: [0, 0.45, 0.8, 0.9, 1], ease: 'easeInOut' },
}
const GIFT_LEAVING: MotionPreset = {
  animate: { scaleX: [1, 1.05, 0.7], scaleY: [1, 0.94, 0.7], opacity: [1, 1, 0], y: [0, 0, -30] },
  transition: { duration: 0.6, delay: 1.9 },
}
const BACKDROP_LEAVING: MotionPreset = {
  animate: { opacity: 0 },
  transition: { duration: MotionDurations.M, delay: 2.2 },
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
  contents?: GiftContents
}

export function OpenGiftArt({ className, contents }: OpenGiftArtProps): React.JSX.Element {
  const isHydrated = useIsHydrated()
  const shouldReduceMotion = useShouldReduceMotion()
  const [round, setRound] = useState(0)
  const [isClosing, setIsClosing] = useState(false)
  const [isRaining, setIsRaining] = useState(false)

  const celebrate = useCallback((): void => {
    if (shouldReduceMotion) return
    setIsClosing(true)
    setIsRaining(true)
  }, [shouldReduceMotion])

  const stopRain = useCallback((): void => {
    setIsRaining(false)
  }, [])

  useEffect(() => {
    if (!isClosing) return
    const timer = setTimeout(() => {
      setIsClosing(false)
      setRound((count) => count + 1)
    }, CLOSING_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [isClosing])

  return (
    <div aria-hidden="true" className={cn('relative', className)}>
      <svg viewBox={ART_VIEW_BOX} className="block h-auto w-full overflow-visible">
        {isHydrated ? (
          <RandomGift
            key={`${shouldReduceMotion ? 'opened' : 'opening'}-${String(round)}`}
            chosenContents={contents ?? null}
            isClosing={isClosing}
            onAllTried={celebrate}
            shouldReduceMotion={shouldReduceMotion}
          />
        ) : null}
        <GlassCoffee shouldReduceMotion={shouldReduceMotion} />
        <Confetti shouldReduceMotion={shouldReduceMotion} />
      </svg>
      {isRaining ? (
        <ConfettiRain
          onDone={stopRain}
          pieceCount={CONFETTI_COUNT}
          fallDistancePx={CONFETTI_FALL_PX}
        />
      ) : null}
    </div>
  )
}

interface RandomGiftProps {
  chosenContents: GiftContents | null
  isClosing: boolean
  onAllTried: () => void
  shouldReduceMotion: boolean
}

function RandomGift({
  chosenContents,
  isClosing,
  onAllTried,
  shouldReduceMotion,
}: RandomGiftProps): React.JSX.Element {
  const paperId = useId()
  const aboveBoxId = useId()
  const aboveFloorId = useId()
  const [{ paper, pattern }] = useState(() => pickRandomGiftWrap(FALLBACK_WRAP))
  const [contents] = useState(() => chosenContents ?? pickGiftContents())
  const { counts, photos, nudges, recordTap } = useGiftRound(
    placeObjects(contents).length,
    onAllTried,
  )
  const cameraTop = CAMERA_TOPS[contents.small.indexOf(SmallObjects.CAMERA)] ?? CAMERA_TOPS[0]
  const rimClassName = OCCASION_PAPER_CLASS_NAMES[paper].tint
  return (
    <>
      <defs>
        <GiftPaperPattern id={paperId} pattern={pattern} paper={paper} scale={PAPER_SCALE} />
        <clipPath id={aboveBoxId}>
          <rect x="0" y="-2000" width="450" height="2208" />
        </clipPath>
        <clipPath id={aboveFloorId}>
          <rect x="0" y="-40" width="450" height="334" />
        </clipPath>
      </defs>
      <motion.g {...(shouldReduceMotion ? {} : pageIn)} {...(isClosing ? BACKDROP_LEAVING : {})}>
        <path
          d={BACKDROP_PATH}
          className={OCCASION_PAPER_CLASS_NAMES[BACKDROP_PAPERS[paper]].paperFill}
        />
        <NightSky skyPath={BACKDROP_PATH} isNight={isLampLit(counts)} />
      </motion.g>
      <motion.g
        {...(shouldReduceMotion ? {} : GIFT_LANDING)}
        {...(isClosing ? GIFT_LEAVING : {})}
        className={isClosing ? 'pointer-events-none' : undefined}
      >
        <g clipPath={`url(#${aboveBoxId})`}>
          <GiftObjects
            contents={contents}
            counts={counts}
            isClosing={isClosing}
            nudges={nudges}
            onTap={recordTap}
            shouldReduceMotion={shouldReduceMotion}
          />
        </g>
        <Lid
          paperId={paperId}
          rimClassName={rimClassName}
          isClosing={isClosing}
          shouldReduceMotion={shouldReduceMotion}
        />
        <GiftBox paperId={paperId} rimClassName={rimClassName} />
        {shouldReduceMotion ? null : <RibbonAndBow />}
        <GiftPhotos photos={photos} contents={contents} cameraTop={cameraTop} spots={PHOTO_SPOTS} />
        <g clipPath={`url(#${aboveFloorId})`} className="pointer-events-none">
          <g transform={getLampSlot(contents)}>
            <LampLight isLit={isLampLit(counts) && !isClosing} />
          </g>
        </g>
      </motion.g>
    </>
  )
}

interface GiftObjectsProps {
  contents: GiftContents
  counts: TapCounts
  isClosing: boolean
  nudges: GiftNudges
  onTap: (name: GiftObjectName) => void
  shouldReduceMotion: boolean
}

function GiftObjects({
  contents,
  counts,
  isClosing,
  nudges,
  onTap,
  shouldReduceMotion,
}: GiftObjectsProps): React.JSX.Element {
  return (
    <>
      {placeObjects(contents).map(({ name, slot }, order) => (
        <g key={name} transform={slot}>
          <motion.g
            initial={shouldReduceMotion ? false : { y: HIDDEN_IN_BOX_PX }}
            animate={{ y: isClosing ? HIDDEN_IN_BOX_PX : 0 }}
            transition={
              isClosing
                ? { duration: MotionDurations.L, ease: 'easeIn', delay: order * SINK_STEP_S }
                : {
                    duration: MotionDurations.L,
                    ease: MotionEasings.SPRING,
                    delay: OBJECTS_START_S + order * OBJECT_STEP_S,
                  }
            }
          >
            <TappableObject name={name} taps={counts[name] ?? 0} nudges={nudges} onTap={onTap} />
          </motion.g>
        </g>
      ))}
    </>
  )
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
  isClosing: boolean
  shouldReduceMotion: boolean
}

function Lid({
  paperId,
  rimClassName,
  isClosing,
  shouldReduceMotion,
}: LidProps): React.JSX.Element {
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

function RibbonAndBow(): React.JSX.Element {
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
