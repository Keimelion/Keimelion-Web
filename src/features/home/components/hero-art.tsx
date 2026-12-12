'use client'

import { motion } from 'motion/react'
import { CasseroleIcon, LampIcon, PlantIcon, SunShape, TeacupIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notificationIn } from '@/lib/motion'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import type { GiftPattern } from '@/lib/occasions/gift-pattern'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn, doNothing } from '@/lib/utils'

const LAMP_PRICE = 64
const LAMP_CURRENCY = 'EUR'

export function HeroArt(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div aria-hidden="true" className="relative size-[324px] lg:size-[470px]">
      <div className="absolute top-0 left-0 size-[470px] origin-top-left scale-[0.69] lg:scale-100">
        <div className="absolute top-2 left-[42px] h-[436px] w-[352px] rounded-[176px_176px_25px_25px] bg-paper-lilac" />
        <SunShape className="absolute top-[47px] left-[3px] size-[90px] text-paper-mustard" />
        <motion.p
          {...notificationIn}
          className="absolute top-[23px] right-0 z-10 flex rotate-3 items-center gap-1.5 rounded-[13px] border border-b-[3px] border-rule border-b-success bg-raised px-3 py-1.5 text-[13px] font-semibold text-ink shadow-card"
        >
          {t('home.hero_art.reserved_toast')}
        </motion.p>
        <HeroListCard />
        <WrappedGift
          paper={OccasionPapers.SKY}
          pattern={GiftPatterns.GINGHAM}
          mode={WrappedGiftModes.STATIC}
          onDone={doNothing}
          className="absolute bottom-[52px] left-[25px] z-10 h-[62px] w-[74px] -rotate-8 rounded-md"
        />
        <WrappedGift
          paper={OccasionPapers.MUSTARD}
          pattern={GiftPatterns.CONFETTI}
          mode={WrappedGiftModes.STATIC}
          onDone={doNothing}
          className="absolute bottom-1 left-0 z-10 h-[74px] w-[92px] -rotate-3 rounded-md"
        />
      </div>
    </div>
  )
}

function HeroListCard(): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  return (
    <div className="absolute top-[75px] left-[72px] flex w-[302px] flex-col gap-[11px] rounded-[20px] bg-raised p-[15px] text-ink shadow-float">
      <div className="flex flex-col">
        <span className="font-hand text-lg leading-[18px] font-semibold text-hand">
          {t('home.hero_art.kicker')}
        </span>
        <span className="font-display text-[28px] leading-none font-extrabold tracking-[-0.035em]">
          {t('home.hero_art.couple')}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <HeroTile paper={OccasionPapers.MUSTARD} icon={CasseroleIcon} isWrapping>
          <span className="text-xs font-semibold text-muted-foreground">
            {t('home.hero_art.pot')}
          </span>
        </HeroTile>
        <GivenTile paper={OccasionPapers.ROSE} pattern={GiftPatterns.CONFETTI} icon={PlantIcon} />
        <GivenTile paper={OccasionPapers.MINT} pattern={GiftPatterns.STRIPES} icon={TeacupIcon} />
        <HeroTile paper={OccasionPapers.SKY} icon={LampIcon} isWrapping={false}>
          <span className="flex items-center justify-between">
            <span className="font-mono text-xs">{formatPrice(LAMP_PRICE, LAMP_CURRENCY)}</span>
            <span className="rounded-pill bg-brand px-2 py-0.5 text-[11px] font-bold text-on-brand">
              {t('home.hero_art.reserve')}
            </span>
          </span>
        </HeroTile>
      </div>
    </div>
  )
}

interface HeroTileProps {
  paper: OccasionPaper
  icon: React.ComponentType<LineIconProps>
  isWrapping: boolean
  children: React.ReactNode
}

function HeroTile({ paper, icon: Icon, isWrapping, children }: HeroTileProps): React.JSX.Element {
  const drawing = (
    <span
      className={cn(
        'flex h-[72px] w-full items-center justify-center rounded-lg text-ink',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <Icon className="size-11" />
    </span>
  )
  return (
    <div className="flex flex-col gap-[5px] rounded-[11px] bg-surface p-[5px] shadow-card">
      {isWrapping ? (
        <WrappedGift
          paper={OccasionPapers.LILAC}
          mode={WrappedGiftModes.WRAP}
          onDone={doNothing}
          className="h-[72px] rounded-lg"
        >
          {drawing}
        </WrappedGift>
      ) : (
        drawing
      )}
      <span className="px-[3px]">{children}</span>
    </div>
  )
}

interface GivenTileProps {
  paper: OccasionPaper
  pattern: GiftPattern
  icon: React.ComponentType<LineIconProps>
}

function GivenTile({ paper, pattern, icon }: GivenTileProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-[5px] rounded-[11px] bg-surface p-[5px] shadow-card">
      <WrappedGift
        paper={paper}
        pattern={pattern}
        mode={WrappedGiftModes.STATIC}
        onDone={doNothing}
        className="h-[72px] rounded-lg"
      >
        <HiddenDrawing icon={icon} />
      </WrappedGift>
      <span className="px-[3px] font-hand text-sm leading-[14px] font-semibold text-hand">
        {t('home.hero_art.given')}
      </span>
    </div>
  )
}

interface HiddenDrawingProps {
  icon: React.ComponentType<LineIconProps>
}

function HiddenDrawing({ icon: Icon }: HiddenDrawingProps): React.JSX.Element {
  return (
    <span className="flex size-full items-center justify-center">
      <Icon className="size-11" />
    </span>
  )
}
