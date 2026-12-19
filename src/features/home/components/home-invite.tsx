'use client'

import { motion } from 'motion/react'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { InvitationFrame } from '@/features/collaboration/components/invitation-tile'
import { InvitationEnvelope } from '@/features/collaboration/components/invitation-tile/invitation-envelope'
import { useLoopReplay } from '@/features/home/hooks/use-loop-replay'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { envelopeCard, useShouldReduceMotion } from '@/lib/motion'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'
import { HomeArtPanel } from './home-art-panel'
import { HomeArtSides, HomeFeatureSection } from './home-feature-section'

const ENVELOPE_PAPER = OccasionPapers.LILAC
const ENVELOPE_REPLAY_MS = 5200

export function HomeInvite(): React.JSX.Element {
  const t = useTranslate()
  const replay = useLoopReplay(ENVELOPE_REPLAY_MS)
  return (
    <HomeFeatureSection
      titleId="home-invite-title"
      kicker={t('home.invite.kicker')}
      title={t('home.invite.title')}
      text={t('home.invite.text')}
      artSide={HomeArtSides.LEFT}
      isRaised={false}
      art={
        <HomeArtPanel paper={OccasionPapers.SKY}>
          <InvitationArt key={replay} />
        </HomeArtPanel>
      }
    />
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
                name: t('home.invite.inviter'),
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
