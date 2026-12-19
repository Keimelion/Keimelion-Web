'use client'

import { AnimatePresence, motion } from 'motion/react'
import { FlowerShape, HeartIcon, HomeIcon, LinkIcon, MailIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { PersonAvatar } from '@/components/shared/person-avatar'
import { useLoopReplay } from '@/features/home/hooks/use-loop-replay'
import { usePhaseSequence } from '@/features/home/hooks/use-phase-sequence'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { land, MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'
import { HomeArtPanel } from './home-art-panel'
import { HomeArtSides, HomeFeatureSection } from './home-feature-section'

const SHARE_REPLAY_MS = 7500
const TAP_SCALE = 0.86
const FIRST_REPLY_SEED = 'grandma'
const SECOND_REPLY_SEED = 'jules'

const SharePhases = {
  EMPTY: 0,
  SHEET: 1,
  TAPPED: 2,
  SENT: 3,
  FIRST_REPLY: 4,
  SECOND_REPLY: 5,
} as const

type SharePhase = (typeof SharePhases)[keyof typeof SharePhases]

const PHASE_START_TIMES_MS: readonly number[] = [0, 400, 1500, 1900, 3100, 4300]

interface ShareTarget {
  labelId: MessageId
  icon: React.ComponentType<LineIconProps>
  paper: OccasionPaper
}

const SHARE_TARGETS: readonly ShareTarget[] = [
  { labelId: 'home.share.target_family', icon: HomeIcon, paper: OccasionPapers.LILAC },
  { labelId: 'home.share.target_friends', icon: HeartIcon, paper: OccasionPapers.ROSE },
  { labelId: 'home.share.target_email', icon: MailIcon, paper: OccasionPapers.SKY },
  { labelId: 'home.share.target_copy', icon: LinkIcon, paper: OccasionPapers.MUSTARD },
]

export function HomeShareLink(): React.JSX.Element {
  const t = useTranslate()
  const replay = useLoopReplay(SHARE_REPLAY_MS)
  return (
    <HomeFeatureSection
      titleId="home-share-title"
      kicker={t('home.share.kicker')}
      title={t('home.share.title')}
      text={t('home.share.text')}
      artSide={HomeArtSides.LEFT}
      isRaised={false}
      art={
        <HomeArtPanel paper={OccasionPapers.ROSE}>
          <PhoneScene key={replay} />
        </HomeArtPanel>
      }
    />
  )
}

function PhoneScene(): React.JSX.Element {
  const t = useTranslate()
  const phase = usePhaseSequence(PHASE_START_TIMES_MS, SharePhases.SECOND_REPLY) as SharePhase
  const isSheetOpen = phase === SharePhases.SHEET || phase === SharePhases.TAPPED
  return (
    <div className="h-[420px] w-[250px] rounded-[34px] bg-footer p-2 shadow-float">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[27px] bg-surface text-ink">
        <div className="flex items-center gap-2 border-b border-rule bg-raised px-3 pt-5 pb-2.5">
          <span className="flex -space-x-2">
            <PersonAvatar
              name={t('home.share.first_reply_name')}
              seed={FIRST_REPLY_SEED}
              backgroundPaper={OccasionPapers.MUSTARD}
              className="size-7 rounded-full ring-2 ring-raised"
            />
            <PersonAvatar
              name={t('home.share.second_reply_name')}
              seed={SECOND_REPLY_SEED}
              backgroundPaper={OccasionPapers.SKY}
              className="size-7 rounded-full ring-2 ring-raised"
            />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-sm leading-4 font-bold">{t('home.share.chat_title')}</span>
            <span className="text-[10px] text-muted-foreground">
              {t('home.share.chat_members')}
            </span>
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-end gap-2 p-3">
          {phase >= SharePhases.SENT ? <SentLink /> : null}
          {phase >= SharePhases.FIRST_REPLY ? (
            <Reply
              name={t('home.share.first_reply_name')}
              seed={FIRST_REPLY_SEED}
              paper={OccasionPapers.MUSTARD}
              text={t('home.share.first_reply')}
            />
          ) : null}
          {phase >= SharePhases.SECOND_REPLY ? (
            <Reply
              name={t('home.share.second_reply_name')}
              seed={SECOND_REPLY_SEED}
              paper={OccasionPapers.SKY}
              text={t('home.share.second_reply')}
            />
          ) : null}
        </div>
        <AnimatePresence>
          {isSheetOpen ? (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: MotionDurations.M, ease: MotionEasings.SHEET }}
              className="absolute inset-x-0 bottom-0 flex flex-col gap-3 rounded-t-[22px] bg-raised px-3 pt-2.5 pb-5 shadow-popover"
            >
              <span className="mx-auto h-1 w-9 rounded-pill bg-rule" />
              <span className="text-center text-xs font-semibold">
                {t('home.share.sheet_title')}
              </span>
              <span className="grid grid-cols-4 gap-1">
                {SHARE_TARGETS.map((target, index) => (
                  <ShareTargetButton
                    key={target.labelId}
                    target={target}
                    isTapped={index === 0 && phase === SharePhases.TAPPED}
                  />
                ))}
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}

interface ShareTargetButtonProps {
  target: ShareTarget
  isTapped: boolean
}

function ShareTargetButton({ target, isTapped }: ShareTargetButtonProps): React.JSX.Element {
  const t = useTranslate()
  const Icon = target.icon
  return (
    <span className="flex flex-col items-center gap-1">
      <motion.span
        animate={isTapped ? { scale: [1, TAP_SCALE, 1] } : {}}
        transition={{ duration: MotionDurations.M }}
        className={cn(
          'grid size-11 place-items-center rounded-full text-ink',
          OCCASION_PAPER_CLASS_NAMES[target.paper].paper,
          isTapped && 'ring-2 ring-brand ring-offset-2 ring-offset-raised',
        )}
      >
        <Icon className="size-5" />
      </motion.span>
      <span className="text-[10px] leading-3">{t(target.labelId)}</span>
    </span>
  )
}

function SentLink(): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <motion.div
      {...(shouldReduceMotion ? {} : land)}
      className="flex max-w-[88%] flex-col gap-1 self-end rounded-2xl rounded-br-md bg-brand p-1.5 text-on-brand"
    >
      <span className="flex flex-col overflow-hidden rounded-xl bg-raised text-ink">
        <span className="flex h-14 items-center justify-center gap-2 bg-paper-lilac">
          <FlowerShape className="size-7 text-ink" />
          <span className="font-display text-base leading-none font-extrabold tracking-[-0.035em]">
            {t('home.hero_art.couple')}
          </span>
        </span>
        <span className="flex flex-col px-2 py-1.5">
          <span className="text-[11px] leading-4 font-bold">{t('home.share.preview_title')}</span>
          <span className="font-mono text-[9px] text-muted-foreground">
            {t('home.share.preview_host')}
          </span>
        </span>
      </span>
      <span className="px-1.5 pb-0.5 text-xs leading-4">{t('home.share.message')}</span>
    </motion.div>
  )
}

interface ReplyProps {
  name: string
  seed: string
  paper: OccasionPaper
  text: string
}

function Reply({ name, seed, paper, text }: ReplyProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: MotionDurations.M, ease: MotionEasings.SPRING }}
      style={{ originX: 0, originY: 1 }}
      className="flex max-w-[88%] items-end gap-1.5 self-start"
    >
      <PersonAvatar
        name={name}
        seed={seed}
        backgroundPaper={paper}
        className="size-6 rounded-full"
      />
      <span className="flex flex-col rounded-2xl rounded-bl-md bg-raised px-2.5 py-1.5 shadow-card">
        <span className="text-[10px] leading-3 font-bold text-muted-foreground">{name}</span>
        <span className="text-xs leading-4">{text}</span>
      </span>
    </motion.div>
  )
}
