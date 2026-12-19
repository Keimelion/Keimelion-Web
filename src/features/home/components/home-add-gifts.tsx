'use client'

import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { Search, ShoppingBag, Star } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { BowIcon, FlowerShape, TeacupIcon } from '@/components/icons'
import { BowLogo, BowLogoTones } from '@/components/shared/bow-logo'
import { Thumb } from '@/components/shared/thumb'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { useLoopReplay } from '@/features/home/hooks/use-loop-replay'
import { usePhaseSequence } from '@/features/home/hooks/use-phase-sequence'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import { cn, doNothing } from '@/lib/utils'
import { HomeArtPanel } from './home-art-panel'
import { HomeArtSides, HomeFeatureSection } from './home-feature-section'

const ADD_REPLAY_MS = 7200
const TEAPOT_PRICE = 45
const PRICE_CURRENCY = 'EUR'
const REVIEW_COUNT = 128
const STAR_COUNT = 5
const CLICK_SCALE = 0.8
const PRESS_SCALE = 0.94
const CURSOR_MOVE_S = 0.7
const CURSOR_CLICK_S = 0.3
const CURSOR_TIP_X = 3
const CURSOR_TIP_Y = 2
const CURSOR_START = { x: 90, y: 230, opacity: 0 }
const CURSOR_LEAVE_X = '+=40'
const CURSOR_LEAVE_Y = '+=60'

const ExtensionPhases = {
  BROWSING: 0,
  TO_ICON: 1,
  POPUP_OPEN: 2,
  TO_BUTTON: 3,
  ADDING: 4,
  ADDED: 5,
  CLOSED: 6,
} as const

type ExtensionPhase = (typeof ExtensionPhases)[keyof typeof ExtensionPhases]

const PHASE_START_TIMES_MS: readonly number[] = [0, 500, 1300, 2100, 2900, 3300, 5600]

interface Point {
  x: number
  y: number
}

function centerWithin(element: HTMLElement, container: HTMLElement): Point {
  let x = element.offsetWidth / 2
  let y = element.offsetHeight / 2
  let current: HTMLElement | null = element
  while (current !== null && current !== container) {
    x += current.offsetLeft
    y += current.offsetTop
    current = current.offsetParent instanceof HTMLElement ? current.offsetParent : null
  }
  return { x, y }
}

function resolveCursorTarget(
  phase: ExtensionPhase,
  icon: HTMLElement | null,
  button: HTMLElement | null,
): HTMLElement | null {
  if (phase === ExtensionPhases.TO_ICON || phase === ExtensionPhases.POPUP_OPEN) return icon
  if (phase === ExtensionPhases.TO_BUTTON || phase === ExtensionPhases.ADDING) return button
  return null
}

function isClickPhase(phase: ExtensionPhase): boolean {
  return phase === ExtensionPhases.POPUP_OPEN || phase === ExtensionPhases.ADDING
}

export function HomeAddGifts(): React.JSX.Element {
  const t = useTranslate()
  const replay = useLoopReplay(ADD_REPLAY_MS)
  return (
    <HomeFeatureSection
      titleId="home-add-title"
      kicker={t('home.add.kicker')}
      title={t('home.add.title')}
      text={t('home.add.text')}
      artSide={HomeArtSides.RIGHT}
      isRaised
      art={
        <HomeArtPanel paper={OccasionPapers.MINT}>
          <ExtensionScene key={replay} />
        </HomeArtPanel>
      }
    />
  )
}

function ExtensionScene(): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  const phase = usePhaseSequence(PHASE_START_TIMES_MS, ExtensionPhases.ADDED) as ExtensionPhase
  const windowRef = useRef<HTMLDivElement>(null)
  const iconRef = useRef<HTMLSpanElement>(null)
  const buttonRef = useRef<HTMLSpanElement>(null)
  const [cursorScope, animateCursor] = useAnimate<SVGSVGElement>()
  const isPopupOpen = phase >= ExtensionPhases.POPUP_OPEN && phase < ExtensionPhases.CLOSED

  useEffect(() => {
    const container = windowRef.current
    if (shouldReduceMotion || container === null) return
    const target = resolveCursorTarget(phase, iconRef.current, buttonRef.current)
    if (target !== null) {
      const center = centerWithin(target, container)
      void animateCursor(
        cursorScope.current,
        { x: center.x - CURSOR_TIP_X, y: center.y - CURSOR_TIP_Y, opacity: 1 },
        { duration: CURSOR_MOVE_S, ease: 'easeInOut' },
      )
    }
    if (phase === ExtensionPhases.CLOSED) {
      void animateCursor(
        cursorScope.current,
        { x: CURSOR_LEAVE_X, y: CURSOR_LEAVE_Y, opacity: 0 },
        { duration: CURSOR_MOVE_S, ease: 'easeInOut' },
      )
    }
    if (isClickPhase(phase)) {
      void animateCursor(
        cursorScope.current,
        { scale: [1, CLICK_SCALE, 1] },
        { duration: CURSOR_CLICK_S },
      )
    }
  }, [phase, shouldReduceMotion, animateCursor, cursorScope])

  return (
    <div
      ref={windowRef}
      className="relative h-[340px] w-full max-w-[460px] overflow-hidden rounded-[18px] bg-raised text-ink shadow-float lg:h-[370px]"
    >
      <div className="flex h-10 items-center gap-2 border-b border-rule bg-surface px-3">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-rule" />
          <span className="size-2.5 rounded-full bg-rule" />
          <span className="size-2.5 rounded-full bg-rule" />
        </span>
        <span className="flex h-6 min-w-0 flex-1 items-center truncate rounded-pill bg-raised px-3 font-mono text-[11px] text-muted-foreground">
          {t('home.add.shop_url')}
        </span>
        <motion.span
          ref={iconRef}
          animate={phase === ExtensionPhases.POPUP_OPEN ? { scale: [1, CLICK_SCALE, 1] } : {}}
          transition={{ duration: CURSOR_CLICK_S }}
          className={cn(
            'grid size-7 place-items-center rounded-lg transition-colors',
            isPopupOpen && 'bg-brand-soft',
          )}
        >
          <BowIcon className="size-4 text-brand" />
        </motion.span>
      </div>
      <ShopPage />
      <AnimatePresence>
        {isPopupOpen ? (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: MotionDurations.M, ease: MotionEasings.SOFT_OUT }}
            style={{ originX: 1, originY: 0 }}
            className="absolute top-11 right-2 z-10 flex w-[214px] flex-col gap-2.5 rounded-2xl border border-rule bg-raised p-3 shadow-popover"
          >
            <BowLogo tone={BowLogoTones.BRAND} hasWordmark className="text-sm" />
            {phase === ExtensionPhases.ADDED ? (
              <AddedState />
            ) : (
              <GiftFormState isPressed={phase === ExtensionPhases.ADDING} buttonRef={buttonRef} />
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
      {shouldReduceMotion ? null : (
        <motion.svg
          ref={cursorScope}
          viewBox="0 0 20 26"
          initial={CURSOR_START}
          className="absolute top-0 left-0 z-20 h-[26px] w-5"
        >
          <path
            d="M2 2v19l5-5 4 8 3-1.5-4-7.5h7z"
            strokeWidth="1.6"
            strokeLinejoin="round"
            className="fill-ink stroke-raised"
          />
        </motion.svg>
      )}
    </div>
  )
}

function ShopPage(): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  return (
    <>
      <div className="flex h-11 items-center justify-between gap-3 border-b border-rule px-4">
        <span className="font-display text-[15px] leading-none font-extrabold tracking-[-0.04em]">
          {t('home.add.shop_name')}
        </span>
        <span className="hidden gap-3 text-[11px] text-muted-foreground lg:flex">
          <span className="font-semibold text-ink">{t('home.add.shop_nav_kitchen')}</span>
          <span>{t('home.add.shop_nav_home')}</span>
          <span>{t('home.add.shop_nav_garden')}</span>
        </span>
        <span className="flex items-center gap-2.5">
          <span className="hidden h-6 w-24 items-center gap-1.5 rounded-pill bg-surface px-2 text-muted-foreground lg:flex">
            <Search className="size-3" />
            <span className="h-1.5 w-12 rounded-pill bg-sunken" />
          </span>
          <span className="relative">
            <ShoppingBag className="size-4" />
            <span className="absolute -top-0.5 -right-1 size-2 rounded-full bg-brand" />
          </span>
        </span>
      </div>
      <div className="flex flex-col gap-2.5 p-4">
        <span className="font-mono text-[10px] text-muted-foreground">
          {t('home.add.shop_breadcrumb')}
        </span>
        <div className="grid grid-cols-[42%_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="grid aspect-square place-items-center rounded-xl bg-paper-rose">
              <TeacupIcon className="size-14 lg:size-20" />
            </span>
            <span className="grid grid-cols-3 gap-1.5">
              <span className="h-8 rounded-md bg-paper-rose ring-2 ring-ink" />
              <span className="h-8 rounded-md bg-paper-mustard" />
              <span className="h-8 rounded-md bg-paper-sky" />
            </span>
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-sm leading-5 font-semibold">{t('home.add.teapot')}</span>
            <span className="flex items-center gap-0.5 text-paper-mustard">
              {Array.from({ length: STAR_COUNT }, (_star, index) => (
                <Star key={index} className="size-3 fill-current" />
              ))}
              <span className="ml-1 text-[10px] text-muted-foreground">
                {t('home.add.shop_reviews', { count: REVIEW_COUNT })}
              </span>
            </span>
            <span className="font-display text-lg leading-6 font-extrabold tracking-[-0.02em]">
              {formatPrice(TEAPOT_PRICE, PRICE_CURRENCY)}
            </span>
            <span className="flex gap-1.5">
              <span className="size-4 rounded-full bg-paper-rose ring-2 ring-ink ring-offset-1 ring-offset-raised" />
              <span className="size-4 rounded-full bg-paper-mustard" />
              <span className="size-4 rounded-full bg-ink" />
            </span>
            <span className="mt-1 grid h-8 place-items-center rounded-lg bg-ink text-xs font-semibold text-raised">
              {t('home.add.shop_buy')}
            </span>
            <span className="mt-1 flex flex-col gap-1.5">
              <span className="h-1.5 w-full rounded-pill bg-sunken" />
              <span className="h-1.5 w-5/6 rounded-pill bg-sunken" />
              <span className="h-1.5 w-2/3 rounded-pill bg-sunken" />
            </span>
          </div>
        </div>
      </div>
    </>
  )
}

interface GiftFormStateProps {
  isPressed: boolean
  buttonRef: React.Ref<HTMLSpanElement>
}

function GiftFormState({ isPressed, buttonRef }: GiftFormStateProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const list = t('home.hero_art.couple')
  return (
    <>
      <div className="flex items-center gap-2 rounded-xl bg-surface p-1.5">
        <span className="overflow-hidden rounded-lg">
          <Thumb kind="drawing" size="xs" paper={OccasionPapers.ROSE} icon={TeacupIcon} />
        </span>
        <span className="min-w-0 flex-1 truncate text-xs font-semibold">
          {t('home.add.teapot')}
        </span>
        <span className="text-xs font-bold tabular-nums">
          {formatPrice(TEAPOT_PRICE, PRICE_CURRENCY)}
        </span>
      </div>
      <span className="flex w-fit items-center gap-1.5 rounded-pill bg-brand px-2.5 py-1 text-[11px] font-semibold text-on-brand">
        <FlowerShape className="size-3" />
        {list}
      </span>
      <motion.span
        ref={buttonRef}
        animate={isPressed ? { scale: [1, PRESS_SCALE, 1] } : {}}
        transition={{ duration: CURSOR_CLICK_S }}
        className="flex min-h-9 items-center justify-center gap-1.5 rounded-pill bg-brand px-3 text-xs font-bold text-on-brand"
      >
        <BowIcon className="size-4" />
        <span className="truncate">{t('home.add.add_to', { list })}</span>
      </motion.span>
    </>
  )
}

function AddedState(): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MotionDurations.M, ease: MotionEasings.SPRING }}
      className="flex flex-col items-center gap-1.5 py-2 text-center"
    >
      <WrappedGift
        paper={OccasionPapers.ROSE}
        mode={WrappedGiftModes.STATIC}
        onDone={doNothing}
        className="size-14 rounded-xl"
      />
      <span className="font-hand text-xl leading-5 font-semibold text-hand">
        {t('home.add.added_kicker')}
      </span>
      <span className="text-xs text-muted-foreground">
        {translateRich('home.add.added_to', {
          list: t('home.hero_art.couple'),
          b: (chunks) => <b className="text-ink">{chunks}</b>,
        })}
      </span>
    </motion.div>
  )
}
