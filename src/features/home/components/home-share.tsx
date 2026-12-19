'use client'

import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { LinkIcon } from '@/components/icons'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { InvitationFrame } from '@/features/collaboration/components/invitation-tile'
import { InvitationEnvelope } from '@/features/collaboration/components/invitation-tile/invitation-envelope'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { envelopeCard, useShouldReduceMotion } from '@/lib/motion'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { HomeSectionTitle } from './home-section-title'

const TITLE_ID = 'home-share-title'
const ENVELOPE_PAPER = OccasionPapers.LILAC
const ENVELOPE_REPLAY_MS = 5200

export function HomeShare(): React.JSX.Element {
  const t = useTranslate()
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-col gap-8 bg-raised py-14 shadow-[0_0_0_100vmax_var(--raised)] [clip-path:inset(0_-100vmax)] lg:flex-row-reverse lg:items-center lg:gap-14 lg:py-24"
    >
      <div className="min-w-0 lg:flex-[1_1_460px]">
        <ShareArt />
      </div>
      <div className="flex min-w-0 flex-col gap-5 lg:flex-[1_1_420px]">
        <HomeSectionTitle
          id={TITLE_ID}
          kicker={t('home.share.kicker')}
          title={t('home.share.title')}
        />
        <p className="max-w-[460px] text-base leading-[1.6] text-pretty text-muted-foreground lg:text-lg">
          {t('home.share.text')}
        </p>
      </div>
    </section>
  )
}

function useEnvelopeReplay(): number {
  const shouldReduceMotion = useShouldReduceMotion()
  const [replay, setReplay] = useState(0)

  useEffect(() => {
    if (shouldReduceMotion) return undefined
    const timer = window.setInterval(() => {
      setReplay((current) => current + 1)
    }, ENVELOPE_REPLAY_MS)
    return (): void => {
      window.clearInterval(timer)
    }
  }, [shouldReduceMotion])

  return replay
}

function ShareArt(): React.JSX.Element {
  const t = useTranslate()
  const replay = useEnvelopeReplay()
  return (
    <div
      aria-hidden="true"
      className="flex flex-col items-center gap-7 rounded-[28px] bg-paper-sky px-5 pt-10 pb-8 lg:px-10 lg:pt-14 lg:pb-10"
    >
      <InvitationArt key={replay} />
      <span className="flex max-w-full items-center gap-2.5 rounded-pill bg-raised py-2 pr-2 pl-4 text-ink shadow-card">
        <LinkIcon className="size-4 shrink-0" />
        <span className="min-w-0 truncate font-mono text-sm">{t('home.share.link_example')}</span>
        <span className="shrink-0 rounded-pill bg-brand px-3 py-1 text-xs font-semibold text-on-brand">
          {t('home.share.copy')}
        </span>
      </span>
    </div>
  )
}

function InvitationArt(): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const shouldReduceMotion = useShouldReduceMotion()
  const paperClassNames = OCCASION_PAPER_CLASS_NAMES[ENVELOPE_PAPER]
  return (
    <div className="relative isolate h-[200px] w-full max-w-[300px] px-2.5 pt-1 pb-2 lg:h-[230px] lg:max-w-[360px] lg:px-4 lg:pt-1.5 lg:pb-2.5">
      <InvitationEnvelope paper={ENVELOPE_PAPER} />
      <motion.div
        {...envelopeCard}
        {...(shouldReduceMotion ? { initial: false, transition: { duration: 0 } } : {})}
        className="relative h-full -rotate-1 drop-shadow-lg lg:-rotate-[1.2deg] dark:drop-shadow-none"
      >
        <div className="invitation-tile-paper h-full rounded-[14px] bg-raised p-2 text-ink">
          <InvitationFrame
            paper={ENVELOPE_PAPER}
            className="items-center justify-center gap-1.5 p-2.5 text-center lg:px-3.5 lg:py-3"
          >
            <p className="flex items-center gap-2">
              <OccasionIcon
                shape={OCCASION_SHAPE_BY_PAPER[ENVELOPE_PAPER]}
                className={cn('size-[18px] shrink-0 lg:size-[22px]', paperClassNames.tint)}
              />
              <span className="font-hand text-[19px] leading-5 font-semibold text-hand lg:text-[22px]">
                {t('collaboration.invitation_tile.kicker')}
              </span>
            </p>
            <p className="text-[11px] text-muted-foreground lg:text-xs">
              {translateRich('collaboration.invitation_tile.from', {
                name: t('home.share.inviter'),
                b: (chunks) => <b className="text-ink">{chunks}</b>,
              })}
            </p>
            <p className="font-display text-xl leading-6 font-extrabold tracking-[-0.035em] lg:text-[22px]">
              {t('home.hero_art.couple')}
            </p>
            <span className="mt-1 inline-flex min-h-8 items-center rounded-pill bg-brand px-3.5 text-sm font-bold text-on-brand">
              {t('collaboration.invitations.accept')}
            </span>
          </InvitationFrame>
        </div>
      </motion.div>
    </div>
  )
}
