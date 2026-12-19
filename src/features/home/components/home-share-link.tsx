'use client'

import { AnimatePresence, motion } from 'motion/react'
import { FlowerShape, HeartIcon, HomeIcon, LinkIcon, MailIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { QrCode } from '@/features/share/components/qr-code'
import { useLoopReplay } from '@/features/home/hooks/use-loop-replay'
import { usePhaseSequence } from '@/features/home/hooks/use-phase-sequence'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { land, MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import { OCCASION_PAPER_CLASS_NAMES, OccasionPapers } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'
import { FamilyAvatar, FamilyMembers } from './family-avatar'
import type { FamilyMember } from './family-avatar'
import { HomeArtPanel } from './home-art-panel'
import { HomeArtSides, HomeFeatureSection } from './home-feature-section'

const SHARE_REPLAY_MS = 8000
const TAP_SCALE = 0.86
const EXAMPLE_LIST_URL = 'https://keimelion.app/l/lea-axel'

const SharePhases = {
  EMPTY: 0,
  SHEET: 1,
  TAPPED: 2,
  SENT: 3,
  FIRST_REPLY: 4,
  SECOND_REPLY: 5,
  THIRD_REPLY: 6,
} as const

type SharePhase = (typeof SharePhases)[keyof typeof SharePhases]

const PHASE_START_TIMES_MS: readonly number[] = [0, 400, 1500, 1900, 3000, 4000, 5000]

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

interface FamilyReply {
  member: FamilyMember
  phase: SharePhase
  nameId: MessageId
  textId: MessageId
}

const FAMILY_REPLIES: readonly FamilyReply[] = [
  {
    member: FamilyMembers.GRANDMA,
    phase: SharePhases.FIRST_REPLY,
    nameId: 'home.share.grandma_name',
    textId: 'home.share.grandma_reply',
  },
  {
    member: FamilyMembers.COUSIN,
    phase: SharePhases.SECOND_REPLY,
    nameId: 'home.share.cousin_name',
    textId: 'home.share.cousin_reply',
  },
  {
    member: FamilyMembers.AUNT,
    phase: SharePhases.THIRD_REPLY,
    nameId: 'home.share.aunt_name',
    textId: 'home.share.aunt_reply',
  },
]

const HEADER_MEMBERS: readonly FamilyMember[] = [
  FamilyMembers.GRANDMA,
  FamilyMembers.GRANDPA,
  FamilyMembers.AUNT,
  FamilyMembers.COUSIN,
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
  const phase = usePhaseSequence(PHASE_START_TIMES_MS, SharePhases.THIRD_REPLY) as SharePhase
  const isSheetOpen = phase === SharePhases.SHEET || phase === SharePhases.TAPPED
  return (
    <div className="h-[490px] w-[260px] shrink-0 rounded-[34px] bg-footer p-2 shadow-float">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[27px] bg-surface text-ink">
        <div className="flex items-center gap-2 border-b border-rule bg-raised px-3 pt-5 pb-2.5">
          <span className="flex -space-x-2.5">
            {HEADER_MEMBERS.map((member) => (
              <FamilyAvatar key={member} member={member} className="size-7 ring-2 ring-raised" />
            ))}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-sm leading-4 font-bold">{t('home.share.chat_title')}</span>
            <span className="text-[10px] text-muted-foreground">
              {t('home.share.chat_members')}
            </span>
          </span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-hidden p-3">
          {phase >= SharePhases.SENT ? <SentLink /> : null}
          {FAMILY_REPLIES.map((reply) =>
            phase >= reply.phase ? (
              <Reply
                key={reply.member}
                member={reply.member}
                name={t(reply.nameId)}
                text={t(reply.textId)}
              />
            ) : null,
          )}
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
      className="flex max-w-[88%] shrink-0 flex-col gap-1 self-end rounded-2xl rounded-br-md bg-brand p-1.5 text-on-brand"
    >
      <span className="flex flex-col overflow-hidden rounded-xl bg-raised text-ink">
        <span className="flex items-center gap-2 bg-paper-lilac p-2">
          <span className="shrink-0 rounded-lg bg-raised p-1">
            <QrCode
              value={EXAMPLE_LIST_URL}
              label={t('home.share.qr_label')}
              className="size-14"
              ref={null}
            />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1">
              <FlowerShape className="size-3.5 shrink-0 text-ink" />
              <span className="font-display text-sm leading-none font-extrabold tracking-[-0.035em]">
                {t('home.hero_art.couple')}
              </span>
            </span>
            <span className="font-hand text-[15px] leading-4 font-semibold text-hand-on-paper">
              {t('home.share.qr_caption')}
            </span>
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
  member: FamilyMember
  name: string
  text: string
}

function Reply({ member, name, text }: ReplyProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: MotionDurations.M, ease: MotionEasings.SPRING }}
      style={{ originX: 0, originY: 1 }}
      className="flex max-w-[90%] shrink-0 items-end gap-1.5 self-start"
    >
      <FamilyAvatar member={member} className="size-7" />
      <span className="flex flex-col rounded-2xl rounded-bl-md bg-raised px-2.5 py-1.5 shadow-card">
        <span className="text-[10px] leading-3 font-bold text-muted-foreground">{name}</span>
        <span className="text-xs leading-4">{text}</span>
      </span>
    </motion.div>
  )
}
