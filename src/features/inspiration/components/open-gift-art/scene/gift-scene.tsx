import { motion } from 'motion/react'
import { useCallback, useId, useState } from 'react'
import { GiftPaperPattern } from '@/components/shared/wrapped-gift/gift-paper-pattern'
import { MotionDurations, land, pageIn } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { pickRandomGiftWrap } from '@/lib/occasions/random-gift-wrap'
import type { GiftWrap } from '@/lib/occasions/random-gift-wrap'
import { SmallObjects } from '../round/gift-object-names'
import { pickNextGiftContents } from '../round/pick-gift-contents'
import type { GiftContents } from '../round/pick-gift-contents'
import { isLampLit } from '../round/tap-counts'
import { useGiftRound } from '../round/use-gift-round'
import { GiftBox } from './gift-box'
import { GiftLid } from './gift-lid'
import { GiftPhotos } from './gift-photos/gift-photos'
import type { PhotoSpot } from './gift-photos/photo-spot'
import { LampLight } from './lamp-light'
import { NightSky } from './night-sky'
import { getLampSlot, placeObjects } from './place-objects'
import { PlacedGiftObjects } from './placed-gift-objects'
import { RibbonAndBow } from './ribbon-and-bow'

const BACKDROP_PATH = 'M85 276V142a125 125 0 0 1 250 0v134a18 18 0 0 1-18 18H103a18 18 0 0 1-18-18z'
const PAPER_SCALE = 1.4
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
const SPARE_BACKDROP_PAPERS = [
  OccasionPapers.LILAC,
  OccasionPapers.ROSE,
  OccasionPapers.SKY,
] as const
const GIFT_LANDING: MotionPreset = {
  ...land,
  initial: { opacity: 0, y: -36, scaleX: 0.96, scaleY: 0.96 },
}
const GIFT_LEAVING: MotionPreset = {
  animate: { scaleX: [1, 1.05, 0.7], scaleY: [1, 0.94, 0.7], opacity: [1, 1, 0], y: [0, 0, -30] },
  transition: { duration: 0.6, delay: 1.9 },
}
const BACKDROP_LEAVING: MotionPreset = {
  animate: { opacity: 0 },
  transition: { duration: MotionDurations.M, delay: 2.2 },
}

function pickBackdropPaper(
  giftPaper: OccasionPaper,
  stagePaper: OccasionPaper | null,
): OccasionPaper {
  const usualPaper = BACKDROP_PAPERS[giftPaper]
  if (usualPaper !== stagePaper) return usualPaper
  return (
    SPARE_BACKDROP_PAPERS.find((paper) => paper !== giftPaper && paper !== stagePaper) ?? usualPaper
  )
}

interface GiftSceneProps {
  stagePaper: OccasionPaper | null
  occasionSlug: string | null
  previousContents: GiftContents | null
  chosenContents: GiftContents | null
  isClosing: boolean
  onAllTried: (contents: GiftContents) => void
  shouldReduceMotion: boolean
}

export function GiftScene({
  occasionSlug,
  stagePaper,
  previousContents,
  chosenContents,
  isClosing,
  onAllTried,
  shouldReduceMotion,
}: GiftSceneProps): React.JSX.Element {
  const paperId = useId()
  const aboveBoxId = useId()
  const aboveFloorId = useId()
  const [{ paper, pattern }] = useState(() => pickRandomGiftWrap(FALLBACK_WRAP))
  const [foregroundLayer, setForegroundLayer] = useState<SVGGElement | null>(null)
  const [contents] = useState(
    () => chosenContents ?? pickNextGiftContents(occasionSlug, previousContents),
  )
  const reportAllTried = useCallback((): void => {
    onAllTried(contents)
  }, [contents, onAllTried])
  const { counts, photos, nudges, recordTap } = useGiftRound(
    placeObjects(contents).length,
    reportAllTried,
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
          className={OCCASION_PAPER_CLASS_NAMES[pickBackdropPaper(paper, stagePaper)].paperFill}
        />
        <NightSky skyPath={BACKDROP_PATH} isNight={isLampLit(counts)} />
      </motion.g>
      <motion.g
        {...(shouldReduceMotion ? {} : GIFT_LANDING)}
        {...(isClosing ? GIFT_LEAVING : {})}
        className={isClosing ? 'pointer-events-none' : undefined}
      >
        <g clipPath={`url(#${aboveBoxId})`}>
          <PlacedGiftObjects
            contents={contents}
            counts={counts}
            foregroundLayer={isClosing ? null : foregroundLayer}
            isClosing={isClosing}
            nudges={nudges}
            onTap={recordTap}
            shouldReduceMotion={shouldReduceMotion}
          />
        </g>
        <GiftLid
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
        <g
          ref={setForegroundLayer}
          clipPath={`url(#${aboveBoxId})`}
          className="pointer-events-none"
        />
      </motion.g>
    </>
  )
}
