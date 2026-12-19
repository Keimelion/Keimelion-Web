'use client'

import { AnimatePresence, motion } from 'motion/react'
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

const ADD_REPLAY_MS = 7000
const TEAPOT_PRICE = 45
const PRICE_CURRENCY = 'EUR'
const CLICK_SCALE = 0.85
const BUTTON_PRESS_SCALE = 0.94

const ExtensionPhases = {
  BROWSING: 0,
  POPUP_OPEN: 1,
  ADDING: 2,
  ADDED: 3,
  CLOSED: 4,
} as const

type ExtensionPhase = (typeof ExtensionPhases)[keyof typeof ExtensionPhases]

const PHASE_START_TIMES_MS: readonly number[] = [0, 1200, 2900, 3400, 5600]

const CURSOR_START_RIGHT = 210
const CURSOR_START_TOP = 170
const CURSOR_PATH = {
  right: [CURSOR_START_RIGHT, 22, 22, 22, 105, 105, 70],
  top: [CURSOR_START_TOP, 18, 18, 18, 228, 228, 262],
  opacity: [0, 1, 1, 1, 1, 1, 0],
}
const CURSOR_START = { right: CURSOR_START_RIGHT, top: CURSOR_START_TOP, opacity: 0 }
const CURSOR_TIMES = [0, 0.15, 0.18, 0.24, 0.4, 0.46, 0.62]
const CURSOR_DURATION_S = ADD_REPLAY_MS / 1000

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
  const formatPrice = useFormatPrice()
  const shouldReduceMotion = useShouldReduceMotion()
  const phase = usePhaseSequence(PHASE_START_TIMES_MS, ExtensionPhases.ADDED) as ExtensionPhase
  const isPopupOpen = phase !== ExtensionPhases.BROWSING && phase !== ExtensionPhases.CLOSED
  return (
    <div className="relative h-[300px] w-full max-w-[400px] overflow-hidden rounded-[18px] bg-raised text-ink shadow-float">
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
          animate={phase === ExtensionPhases.POPUP_OPEN ? { scale: [1, CLICK_SCALE, 1] } : {}}
          transition={{ duration: MotionDurations.M }}
          className={cn(
            'grid size-7 place-items-center rounded-lg transition-colors',
            isPopupOpen && 'bg-brand-soft',
          )}
        >
          <BowIcon className="size-4 text-brand" />
        </motion.span>
      </div>
      <div className="flex gap-4 p-4">
        <span className="grid size-[110px] shrink-0 place-items-center rounded-xl bg-paper-rose text-ink">
          <TeacupIcon className="size-16" />
        </span>
        <div className="flex min-w-0 flex-col gap-1.5 pt-1">
          <span className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
            {t('home.add.shop_name')}
          </span>
          <span className="text-sm leading-5 font-semibold">{t('home.add.teapot')}</span>
          <span className="font-display text-lg font-extrabold tracking-[-0.02em]">
            {formatPrice(TEAPOT_PRICE, PRICE_CURRENCY)}
          </span>
          <span className="mt-1 w-fit rounded-lg bg-sunken px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            {t('home.add.shop_buy')}
          </span>
        </div>
      </div>
      <AnimatePresence>
        {isPopupOpen ? (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: MotionDurations.M, ease: MotionEasings.SOFT_OUT }}
            style={{ originX: 1, originY: 0 }}
            className="absolute top-11 right-2 flex w-[210px] flex-col gap-2.5 rounded-2xl border border-rule bg-raised p-3 shadow-popover"
          >
            <BowLogo tone={BowLogoTones.BRAND} hasWordmark className="text-sm" />
            {phase === ExtensionPhases.ADDED ? <AddedState /> : <GiftFormState phase={phase} />}
          </motion.div>
        ) : null}
      </AnimatePresence>
      {shouldReduceMotion ? null : (
        <motion.svg
          viewBox="0 0 20 26"
          className="absolute z-10 h-[26px] w-5"
          initial={CURSOR_START}
          animate={CURSOR_PATH}
          transition={{ duration: CURSOR_DURATION_S, times: CURSOR_TIMES, ease: 'easeInOut' }}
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

interface GiftFormStateProps {
  phase: ExtensionPhase
}

function GiftFormState({ phase }: GiftFormStateProps): React.JSX.Element {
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
        animate={phase === ExtensionPhases.ADDING ? { scale: [1, BUTTON_PRESS_SCALE, 1] } : {}}
        transition={{ duration: MotionDurations.M }}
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
