'use client'

import { motion } from 'motion/react'
import { CasseroleIcon, LampIcon, LinkIcon, TeacupIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { Thumb } from '@/components/shared/thumb'
import { useLoopReplay } from '@/features/home/hooks/use-loop-replay'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { land, useShouldReduceMotion } from '@/lib/motion'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { HomeArtPanel } from './home-art-panel'
import { HomeArtSides, HomeFeatureSection } from './home-feature-section'

const ADD_REPLAY_MS = 6000
const TYPING_S = 1.2
const TYPING_DELAY_S = 0.4
const LANDING_DELAY_S = 2
const PRICE_CURRENCY = 'EUR'
const TEAPOT_PRICE = 45
const POT_PRICE = 89
const LAMP_PRICE = 64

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
          <AddGiftArt key={replay} />
        </HomeArtPanel>
      }
    />
  )
}

function AddGiftArt(): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-4">
      <span className="flex items-center gap-2.5 rounded-pill bg-raised py-2 pr-2 pl-4 text-ink shadow-card">
        <LinkIcon className="size-4 shrink-0" />
        <motion.span
          initial={shouldReduceMotion ? false : { clipPath: 'inset(0 100% 0 0)' }}
          animate={{ clipPath: 'inset(0 0% 0 0)' }}
          transition={{ duration: TYPING_S, delay: TYPING_DELAY_S, ease: 'linear' }}
          className="min-w-0 flex-1 truncate font-mono text-sm"
        >
          {t('home.add.link_example')}
        </motion.span>
        <span className="shrink-0 rounded-pill bg-brand px-3 py-1 text-xs font-semibold text-on-brand">
          {t('home.add.add')}
        </span>
      </span>
      <div className="flex flex-col gap-2.5 rounded-[22px] bg-raised p-4 text-ink shadow-float">
        <span className="font-display text-lg leading-none font-extrabold tracking-[-0.035em]">
          {t('home.hero_art.couple')}
        </span>
        <motion.div
          {...(shouldReduceMotion ? {} : land)}
          transition={{ ...land.transition, delay: LANDING_DELAY_S }}
        >
          <GiftRow
            paper={OccasionPapers.ROSE}
            icon={TeacupIcon}
            name={t('home.add.teapot')}
            price={formatPrice(TEAPOT_PRICE, PRICE_CURRENCY)}
            isNew
          />
        </motion.div>
        <GiftRow
          paper={OccasionPapers.MUSTARD}
          icon={CasseroleIcon}
          name={t('home.hero_art.pot')}
          price={formatPrice(POT_PRICE, PRICE_CURRENCY)}
          isNew={false}
        />
        <GiftRow
          paper={OccasionPapers.SKY}
          icon={LampIcon}
          name={t('home.hero_art.lamp')}
          price={formatPrice(LAMP_PRICE, PRICE_CURRENCY)}
          isNew={false}
        />
      </div>
    </div>
  )
}

interface GiftRowProps {
  paper: OccasionPaper
  icon: React.ComponentType<LineIconProps>
  name: string
  price: string
  isNew: boolean
}

function GiftRow({ paper, icon, name, price, isNew }: GiftRowProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-2">
      <span className="overflow-hidden rounded-xl">
        <Thumb kind="drawing" size="xs" paper={paper} icon={icon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-semibold">{name}</span>
        {isNew ? (
          <span className="font-hand text-base leading-4 font-semibold text-hand">
            {t('home.add.just_added')}
          </span>
        ) : null}
      </span>
      <span className="font-display text-base font-extrabold tracking-[-0.02em] tabular-nums">
        {price}
      </span>
    </div>
  )
}
