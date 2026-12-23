'use client'

import { AnimatePresence, motion, useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Confetti } from '@/components/shared/confetti'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { useTranslate } from '@/lib/i18n/use-translate'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import type { GiftPattern } from '@/lib/occasions/gift-pattern'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn, doNothing } from '@/lib/utils'
import { pickRandomGiftWrap } from '@/lib/occasions/random-gift-wrap'
import { HomeArtSides, HomeFeatureSection } from './home-feature-section'

const RESERVED_BEFORE = 4
const GIFT_TOTAL = 7
const FALL_FIRST_DELAY_S = 0.4
const FALL_STEP_S = 1.2
const FALL_DURATION_S = 2
const FALL_FROM_PX = -280
const FALL_KEYFRAME_TIMES = [0, 0.68, 0.72, 0.84, 0.92, 1]
const FALL_FADE_IN_S = 0.24
const PLUS_ONE_S = 0.9
const MS_PER_SECOND = 1000
const SHELF_FULL_HOLD_MS = 3400
const SHELF_CLEAR_MS = 400
const CONFETTI_PIECE_COUNT = 44
const CONFETTI_FALL_PX = 440
const SHELF_CLEAR_S = SHELF_CLEAR_MS / MS_PER_SECOND

const FALLING_KEYFRAMES = {
  opacity: [0, 1, 1, 1, 1, 1],
  y: [FALL_FROM_PX, 0, 0, -24, 0, 0],
  rotate: [-22, 6, 0, -5, 2, 0],
  scaleX: [1, 1, 1.18, 0.94, 1.06, 1],
  scaleY: [1, 1, 0.78, 1.08, 0.94, 1],
}

interface ShelfGift {
  paper: OccasionPaper
  pattern: GiftPattern
  className: string
}

const SHELVED_GIFTS: readonly ShelfGift[] = [
  { paper: OccasionPapers.ROSE, pattern: GiftPatterns.DOTS, className: 'h-[52px] w-16' },
  {
    paper: OccasionPapers.MUSTARD,
    pattern: GiftPatterns.GINGHAM,
    className: 'h-[76px] w-[46px] -rotate-4',
  },
  { paper: OccasionPapers.SKY, pattern: GiftPatterns.STARS, className: 'h-10 w-14 rotate-3' },
  { paper: OccasionPapers.MINT, pattern: GiftPatterns.STRIPES, className: 'h-[62px] w-[72px]' },
]

const FALLING_GIFTS: readonly ShelfGift[] = [
  { paper: OccasionPapers.LILAC, pattern: GiftPatterns.STARS, className: 'h-[52px] w-[52px]' },
  { paper: OccasionPapers.MUSTARD, pattern: GiftPatterns.CONFETTI, className: 'h-16 w-11' },
  { paper: OccasionPapers.SKY, pattern: GiftPatterns.DOTS, className: 'h-11 w-15' },
]

function wrapAtRandom(gifts: readonly ShelfGift[]): readonly ShelfGift[] {
  return gifts.map((gift) => ({ ...gift, ...pickRandomGiftWrap(gift) }))
}

export function HomeShelf(): React.JSX.Element {
  const t = useTranslate()
  return (
    <HomeFeatureSection
      titleId="home-shelf-title"
      kicker={t('home.shelf.kicker')}
      title={t('home.shelf.title')}
      text={t('home.shelf.text')}
      artSide={HomeArtSides.RIGHT}
      isRaised
      art={<ShelfCard />}
    />
  )
}

function ShelfCard(): React.JSX.Element {
  const t = useTranslate()
  const cardRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(cardRef, { once: true, amount: 0.5 })
  const shouldReduceMotion = useShouldReduceMotion()
  const [landedCount, setLandedCount] = useState(0)
  const [cycle, setCycle] = useState(0)
  const [isClearing, setIsClearing] = useState(false)
  const [fallingGifts, setFallingGifts] = useState<readonly ShelfGift[]>(FALLING_GIFTS)
  const isShelfFull = landedCount === FALLING_GIFTS.length

  useEffect(() => {
    if (shouldReduceMotion || !isShelfFull) return undefined
    const clearTimer = window.setTimeout(() => {
      setIsClearing(true)
    }, SHELF_FULL_HOLD_MS)
    const restartTimer = window.setTimeout(() => {
      setIsClearing(false)
      setLandedCount(0)
      setFallingGifts(wrapAtRandom(FALLING_GIFTS))
      setCycle((current) => current + 1)
    }, SHELF_FULL_HOLD_MS + SHELF_CLEAR_MS)
    return (): void => {
      window.clearTimeout(clearTimer)
      window.clearTimeout(restartTimer)
    }
  }, [isShelfFull, shouldReduceMotion])

  const shownLandedCount = shouldReduceMotion ? FALLING_GIFTS.length : landedCount
  const reservedCount = RESERVED_BEFORE + shownLandedCount
  return (
    <div
      ref={cardRef}
      aria-hidden="true"
      className="@container relative flex flex-col gap-6 overflow-hidden rounded-[28px] bg-paper-lilac px-7 pt-8 pb-7 text-ink"
    >
      <div className="flex flex-col">
        <span className="font-hand text-[length:clamp(26px,3.4vw,34px)] leading-none font-semibold text-hand-on-paper">
          {t('home.hero_art.kicker')}
        </span>
        <span className="font-display text-[length:clamp(36px,11cqi,68px)] leading-[0.95] font-extrabold tracking-[-0.04em] wrap-break-word">
          {t('home.hero_art.couple')}
        </span>
      </div>
      <div className="@container [clip-path:inset(-9999px_0_-9999px_0)]">
        <div className="flex min-h-24 origin-bottom-left items-end gap-2.5 px-3 @max-[478px]:scale-90 @max-[430px]:scale-80 @max-[383px]:scale-72 @max-[345px]:scale-65 @max-[310px]:scale-58 @max-[280px]:scale-52">
          {SHELVED_GIFTS.map((gift) => (
            <ShelfParcel key={gift.paper} gift={gift} />
          ))}
          {fallingGifts.map((gift, index) => (
            <span key={gift.className} className={cn('relative shrink-0', gift.className)}>
              <span className="absolute inset-0 rounded-lg border-2 border-dashed border-ink opacity-35" />
              {shouldReduceMotion ? (
                <ShelfParcel gift={{ ...gift, className: 'absolute inset-0' }} />
              ) : (
                <motion.span
                  key={cycle}
                  className="absolute inset-0"
                  animate={{ opacity: isClearing ? 0 : 1 }}
                  transition={{ duration: SHELF_CLEAR_S, ease: MotionEasings.STANDARD }}
                >
                  <motion.span
                    className="absolute inset-0"
                    initial={{ opacity: 0, y: FALL_FROM_PX, rotate: -22 }}
                    {...(isInView ? { animate: FALLING_KEYFRAMES } : {})}
                    transition={{
                      duration: FALL_DURATION_S,
                      times: FALL_KEYFRAME_TIMES,
                      ease: MotionEasings.SPRING,
                      delay: FALL_FIRST_DELAY_S + index * FALL_STEP_S,
                      opacity: {
                        duration: FALL_FADE_IN_S,
                        delay: FALL_FIRST_DELAY_S + index * FALL_STEP_S,
                      },
                    }}
                    onAnimationComplete={() => {
                      setLandedCount((count) => count + 1)
                    }}
                  >
                    <ShelfParcel gift={{ ...gift, className: 'absolute inset-0' }} />
                  </motion.span>
                </motion.span>
              )}
            </span>
          ))}
        </div>
        <div className="h-2 rounded-sm bg-ink opacity-85" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2.5 text-[15px] font-semibold">
          <span className="relative">
            <span className="inline-grid h-8 min-w-8 place-items-center overflow-hidden rounded-pill bg-paper-mustard px-2 font-bold tabular-nums">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={reservedCount}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: MotionDurations.S, ease: MotionEasings.STANDARD }}
                  className="[grid-area:1/1]"
                >
                  {reservedCount}
                </motion.span>
              </AnimatePresence>
            </span>
            {shownLandedCount === 0 || shouldReduceMotion ? null : (
              <motion.span
                key={shownLandedCount}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: [0, 1, 1, 0], y: [4, -6, -10, -14] }}
                transition={{ duration: PLUS_ONE_S, times: [0, 0.2, 0.8, 1] }}
                className="absolute -top-5 left-[calc(100%-6px)] font-hand text-2xl leading-none font-semibold whitespace-nowrap text-hand-on-paper"
              >
                {t('home.shelf.plus_one')}
              </motion.span>
            )}
          </span>
          {t('home.shelf.reserved_out_of', { total: GIFT_TOTAL })}
        </span>
      </div>
      {isShelfFull && !shouldReduceMotion ? (
        <Confetti
          key={cycle}
          pieceCount={CONFETTI_PIECE_COUNT}
          fallDistancePx={CONFETTI_FALL_PX}
          onDone={doNothing}
        />
      ) : null}
    </div>
  )
}

interface ShelfParcelProps {
  gift: ShelfGift
}

function ShelfParcel({ gift }: ShelfParcelProps): React.JSX.Element {
  return (
    <WrappedGift
      paper={gift.paper}
      pattern={gift.pattern}
      mode={WrappedGiftModes.STATIC}
      onDone={doNothing}
      className={cn('shrink-0 rounded-lg', gift.className)}
    />
  )
}
