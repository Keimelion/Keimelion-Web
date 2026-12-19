'use client'

import { motion } from 'motion/react'
import { FlowerShape } from '@/components/icons'
import { useTranslate } from '@/lib/i18n/use-translate'
import { HomeSectionTitle } from './home-section-title'

const TITLE_ID = 'home-free-title'
const FLOWER_TURN_DEGREES = 360
const FLOWER_TURN_S = 40

export function HomeFree(): React.JSX.Element {
  const t = useTranslate()
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="relative -mb-22 bg-brand py-14 text-on-brand shadow-[0_0_0_100vmax_var(--brand)] [clip-path:inset(0_-100vmax)] lg:-mb-12 lg:py-24"
    >
      <motion.span
        aria-hidden="true"
        animate={{ rotate: FLOWER_TURN_DEGREES }}
        transition={{ duration: FLOWER_TURN_S, ease: 'linear', repeat: Infinity }}
        className="absolute -top-[46px] left-[calc(50%-50vw-46px)] flex size-[130px] lg:-top-10 lg:left-[calc(50%-50vw-40px)] lg:size-[220px]"
      >
        <FlowerShape className="size-full text-paper-rose dark:text-brand-deep" />
      </motion.span>
      <div className="relative mx-auto flex max-w-[720px] flex-col items-center gap-4.5 text-center">
        <HomeSectionTitle
          id={TITLE_ID}
          kicker={t('home.free.kicker')}
          title={t('home.free.title')}
          className="text-on-brand"
          kickerClassName="text-[length:clamp(26px,3.4vw,36px)] text-paper-rose dark:text-on-brand"
        />
        <p className="text-base leading-[1.6] text-pretty lg:text-lg">{t('home.free.text')}</p>
      </div>
    </section>
  )
}
