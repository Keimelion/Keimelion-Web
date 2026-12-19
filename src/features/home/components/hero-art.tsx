'use client'

import { motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { CasseroleIcon, LampIcon, PlantIcon, SunShape, TeacupIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import type { WrappedGiftMode } from '@/components/shared/wrapped-gift'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { GiftWrap } from '@/features/home/random-gift-wrap'
import { pickRandomGiftWrap } from '@/features/home/random-gift-wrap'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import type { GiftPattern } from '@/lib/occasions/gift-pattern'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn, doNothing } from '@/lib/utils'

const PRICE_CURRENCY = 'EUR'
const POT_PRICE = 89
const LAMP_PRICE = 64
const GIVEN_COUNT = 4
const GIFT_TOTAL = 12
const RESERVE_DELAY_MS = 1400
const GIVEN_HOLD_MS = 2500
const LANDING_WRAP_PACE = 1.9
const RESERVE_PRESS_SCALE = 0.9
const GIFT_PILE_BOB_PX = -6
const GIFT_PILE_BOB_PERIOD_S = 3.2
const GIFT_PILE_BOB: MotionPreset = {
  animate: { y: [0, GIFT_PILE_BOB_PX, 0] },
  transition: { duration: GIFT_PILE_BOB_PERIOD_S, ease: 'easeInOut', repeat: Infinity },
}

const ReservationPhases = {
  IDLE: 'idle',
  WRAPPING: 'wrapping',
  GIVEN: 'given',
  UNWRAPPING: 'unwrapping',
} as const

const TIMED_PHASE_STEPS: Partial<
  Record<ReservationPhase, { next: ReservationPhase; delayMs: number }>
> = {
  [ReservationPhases.IDLE]: { next: ReservationPhases.WRAPPING, delayMs: RESERVE_DELAY_MS },
  [ReservationPhases.GIVEN]: { next: ReservationPhases.UNWRAPPING, delayMs: GIVEN_HOLD_MS },
}

type ReservationPhase = (typeof ReservationPhases)[keyof typeof ReservationPhases]

export function HeroArt(): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="relative rounded-[36px] bg-paper-lilac px-3.5 pt-5.5 pb-3.5 lg:h-[600px] lg:w-full lg:max-w-[560px] lg:min-w-[490px] lg:rounded-none lg:bg-transparent lg:p-0 xl:flex-[1_1_440px]"
    >
      <div className="absolute top-2.5 left-[50px] hidden h-[560px] w-[440px] rounded-[220px_220px_32px_32px] bg-paper-lilac lg:block" />
      <SunShape className="absolute top-[60px] left-1.5 hidden size-[90px] text-paper-mustard lg:block" />
      <HeroListCard />
      <GiftPile />
    </div>
  )
}

function HeroListCard(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="relative flex flex-col gap-4 rounded-[26px] bg-raised p-5 text-ink shadow-float lg:absolute lg:top-[86px] lg:left-[86px] lg:w-[380px]">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-hand text-2xl leading-6 font-semibold text-hand">
            {t('home.hero_art.kicker')}
          </span>
          <span className="font-display text-[32px] leading-none lg:text-[38px] font-extrabold tracking-[-0.04em]">
            {t('home.hero_art.couple')}
          </span>
        </div>
        <span className="flex items-center gap-1.5 text-xs leading-4 font-semibold text-muted-foreground">
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-pill bg-paper-mustard px-1.5 font-bold text-ink">
            {GIVEN_COUNT}
          </span>
          {t('home.hero_art.given_out_of', { total: GIFT_TOTAL })}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ReservedTile />
        <GivenTile
          paper={OccasionPapers.ROSE}
          pattern={GiftPatterns.CONFETTI}
          icon={PlantIcon}
          name={t('home.hero_art.monstera')}
        />
        <GivenTile
          paper={OccasionPapers.MINT}
          pattern={GiftPatterns.STRIPES}
          icon={TeacupIcon}
          name={t('home.hero_art.tea_set')}
        />
        <AvailableTile />
      </div>
    </div>
  )
}

interface ReservationLoop {
  phase: ReservationPhase
  wrap: GiftWrap
  onAnimationDone: () => void
}

const FIRST_WRAP: GiftWrap = { paper: OccasionPapers.LILAC, pattern: GiftPatterns.DOTS }

function useReservationLoop(): ReservationLoop {
  const shouldReduceMotion = useShouldReduceMotion()
  const [phase, setPhase] = useState<ReservationPhase>(ReservationPhases.IDLE)
  const [wrap, setWrap] = useState<GiftWrap>(FIRST_WRAP)

  useEffect(() => {
    const step = TIMED_PHASE_STEPS[phase]
    if (shouldReduceMotion || step === undefined) return undefined
    const timer = window.setTimeout(() => {
      if (step.next === ReservationPhases.WRAPPING) setWrap(pickRandomGiftWrap(FIRST_WRAP))
      setPhase(step.next)
    }, step.delayMs)
    return (): void => {
      window.clearTimeout(timer)
    }
  }, [phase, shouldReduceMotion])

  const onAnimationDone = useCallback((): void => {
    setPhase((current) =>
      current === ReservationPhases.WRAPPING ? ReservationPhases.GIVEN : ReservationPhases.IDLE,
    )
  }, [])

  if (shouldReduceMotion)
    return { phase: ReservationPhases.GIVEN, wrap: FIRST_WRAP, onAnimationDone }
  return { phase, wrap, onAnimationDone }
}

const WRAPPED_GIFT_MODE_BY_PHASE: Readonly<Record<ReservationPhase, WrappedGiftMode>> = {
  [ReservationPhases.IDLE]: WrappedGiftModes.STATIC,
  [ReservationPhases.WRAPPING]: WrappedGiftModes.WRAP,
  [ReservationPhases.GIVEN]: WrappedGiftModes.STATIC,
  [ReservationPhases.UNWRAPPING]: WrappedGiftModes.UNWRAP,
}

function ReservedTile(): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const { phase: reservationPhase, wrap, onAnimationDone } = useReservationLoop()
  const isGiven = reservationPhase === ReservationPhases.GIVEN
  const drawing = <TileDrawing paper={OccasionPapers.MUSTARD} icon={CasseroleIcon} />
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-surface p-1.5 shadow-card">
      {reservationPhase === ReservationPhases.IDLE ? (
        <span className="block h-[92px] overflow-hidden rounded-xl">{drawing}</span>
      ) : (
        <WrappedGift
          key={reservationPhase}
          paper={wrap.paper}
          pattern={wrap.pattern}
          mode={WRAPPED_GIFT_MODE_BY_PHASE[reservationPhase]}
          pace={reservationPhase === ReservationPhases.WRAPPING ? LANDING_WRAP_PACE : 1}
          onDone={onAnimationDone}
          className="h-[92px] rounded-xl"
        >
          {drawing}
        </WrappedGift>
      )}
      <div className="flex flex-col gap-1.5 px-1 pb-1">
        <span className="text-[13px] leading-[18px] font-semibold">{t('home.hero_art.pot')}</span>
        <div className="flex h-7 items-center justify-between">
          <TilePrice amount={formatPrice(POT_PRICE, PRICE_CURRENCY)} isFaded={isGiven} />
          {isGiven ? (
            <motion.span
              initial={{ opacity: 0, y: 4, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: -3 }}
              transition={{ duration: MotionDurations.M, ease: MotionEasings.SPRING }}
              className="font-hand text-xl leading-[22px] font-semibold whitespace-nowrap text-hand"
            >
              {t('home.hero_art.given')}
            </motion.span>
          ) : (
            <motion.span
              animate={
                reservationPhase === ReservationPhases.WRAPPING
                  ? { scale: [1, RESERVE_PRESS_SCALE, 1], opacity: [1, 1, 0] }
                  : { scale: 1, opacity: 1 }
              }
              transition={{ duration: MotionDurations.L, ease: MotionEasings.STANDARD }}
            >
              <ReserveBadge />
            </motion.span>
          )}
        </div>
      </div>
    </div>
  )
}

function AvailableTile(): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-surface p-1.5 shadow-card">
      <span className="block h-[92px] overflow-hidden rounded-xl">
        <TileDrawing paper={OccasionPapers.SKY} icon={LampIcon} />
      </span>
      <div className="flex flex-col gap-1.5 px-1 pb-1">
        <span className="text-[13px] leading-[18px] font-semibold">{t('home.hero_art.lamp')}</span>
        <div className="flex h-7 items-center justify-between">
          <TilePrice amount={formatPrice(LAMP_PRICE, PRICE_CURRENCY)} isFaded={false} />
          <ReserveBadge />
        </div>
      </div>
    </div>
  )
}

interface GivenTileProps {
  paper: OccasionPaper
  pattern: GiftPattern
  icon: React.ComponentType<LineIconProps>
  name: string
}

function GivenTile({ paper, pattern, icon, name }: GivenTileProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-surface p-1.5 shadow-card">
      <WrappedGift
        paper={paper}
        pattern={pattern}
        mode={WrappedGiftModes.STATIC}
        onDone={doNothing}
        className="h-[92px] rounded-xl"
      >
        <TileDrawing paper={paper} icon={icon} />
      </WrappedGift>
      <div className="flex flex-col gap-0.5 px-1 pb-1">
        <span className="text-[13px] leading-[18px] font-semibold text-muted-foreground">
          {name}
        </span>
        <span className="font-hand text-xl leading-[22px] font-semibold text-hand">
          {t('home.hero_art.given')}
        </span>
      </div>
    </div>
  )
}

interface TileDrawingProps {
  paper: OccasionPaper
  icon: React.ComponentType<LineIconProps>
}

function TileDrawing({ paper, icon: Icon }: TileDrawingProps): React.JSX.Element {
  return (
    <span
      className={cn(
        'flex size-full items-center justify-center text-ink',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <Icon className="size-16" />
    </span>
  )
}

interface TilePriceProps {
  amount: string
  isFaded: boolean
}

function TilePrice({ amount, isFaded }: TilePriceProps): React.JSX.Element {
  return (
    <span
      className={cn(
        'font-display text-base font-extrabold tracking-[-0.02em] tabular-nums transition-opacity',
        isFaded && 'opacity-0',
      )}
    >
      {amount}
    </span>
  )
}

function ReserveBadge(): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="inline-flex min-h-7 items-center rounded-pill bg-brand px-3 text-xs font-semibold text-on-brand">
      {t('home.hero_art.reserve')}
    </span>
  )
}

interface PileGift {
  paper: OccasionPaper
  pattern: GiftPattern
  className: string
}

const PILE_GIFTS: readonly PileGift[] = [
  {
    paper: OccasionPapers.MUSTARD,
    pattern: GiftPatterns.CONFETTI,
    className: 'top-[82px] left-[14px] h-[74px] w-[92px] -rotate-3',
  },
  {
    paper: OccasionPapers.ROSE,
    pattern: GiftPatterns.STARS,
    className: 'top-[96px] left-[104px] h-[60px] w-[80px] rotate-4',
  },
  {
    paper: OccasionPapers.SKY,
    pattern: GiftPatterns.GINGHAM,
    className: 'top-[22px] left-[54px] h-[62px] w-[74px] -rotate-8',
  },
]

function GiftPile(): React.JSX.Element {
  return (
    <motion.div
      {...GIFT_PILE_BOB}
      className="absolute -bottom-1.5 -left-6 z-10 hidden h-[170px] w-[200px] lg:block"
    >
      <span className="absolute top-[152px] left-[14px] h-4 w-[172px] rounded-[50%] bg-ink/8" />
      {PILE_GIFTS.map((gift) => (
        <WrappedGift
          key={gift.paper}
          paper={gift.paper}
          pattern={gift.pattern}
          mode={WrappedGiftModes.STATIC}
          onDone={doNothing}
          className={cn('absolute rounded-md', gift.className)}
        />
      ))}
    </motion.div>
  )
}
