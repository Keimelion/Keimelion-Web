'use client'

import { motion } from 'motion/react'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { HomeSectionTitle } from './home-section-title'

const MOMENT_STAGGER_S = 0.9
const MOMENT_FLOAT_PERIOD_S = 5.4
const MOMENT_FLOAT_PX = -8
const MOMENT_FLOAT = { y: [0, MOMENT_FLOAT_PX, 0] }
const TITLE_ID = 'home-moments-title'

interface Moment {
  paper: OccasionPaper
  labelId: MessageId
}

const MOMENTS: readonly Moment[] = [
  { paper: OccasionPapers.LILAC, labelId: 'home.moments.wedding' },
  { paper: OccasionPapers.ROSE, labelId: 'home.moments.birth' },
  { paper: OccasionPapers.SKY, labelId: 'home.moments.first_home' },
  { paper: OccasionPapers.MUSTARD, labelId: 'home.moments.birthday' },
  { paper: OccasionPapers.MINT, labelId: 'home.moments.other' },
]

export function HomeMoments(): React.JSX.Element {
  const t = useTranslate()
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-col gap-8 bg-raised py-14 shadow-[0_0_0_100vmax_var(--raised)] [clip-path:inset(0_-100vmax)] lg:py-24"
    >
      <div className="flex flex-col gap-5">
        <HomeSectionTitle
          id={TITLE_ID}
          kicker={t('home.moments.kicker')}
          title={t('home.moments.title')}
        />
        <p className="max-w-[560px] text-base leading-[1.6] text-pretty text-muted-foreground lg:text-lg">
          {t('home.moments.text')}
        </p>
      </div>
      <ul
        aria-labelledby={TITLE_ID}
        tabIndex={0}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3.5 overflow-x-auto overscroll-x-contain px-4 pb-2 outline-none focus-ring lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {MOMENTS.map((moment, index) => (
          <motion.li
            key={moment.paper}
            animate={MOMENT_FLOAT}
            transition={{
              duration: MOMENT_FLOAT_PERIOD_S,
              ease: 'easeInOut',
              repeat: Infinity,
              delay: index * MOMENT_STAGGER_S,
            }}
            className={cn(
              'flex h-[180px] shrink-0 basis-[150px] snap-start flex-col items-center justify-center gap-3.5 rounded-3xl px-4 text-ink',
              OCCASION_PAPER_CLASS_NAMES[moment.paper].paper,
            )}
          >
            <span className="flex h-[72px] items-center">
              <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[moment.paper]} className="size-16" />
            </span>
            <span className="text-center font-display text-xl leading-6 font-extrabold tracking-[-0.02em]">
              {t(moment.labelId)}
            </span>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
