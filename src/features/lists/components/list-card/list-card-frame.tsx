'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { motion } from 'motion/react'
import Link from 'next/link'
import { AvatarStack, AvatarStackSizes } from '@/components/shared/avatar-stack'
import type { AvatarPerson } from '@/components/shared/avatar-stack'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge, PaperEdgeVariants } from '@/components/shared/paper-edge'
import { ListCountdown } from '@/features/lists/components/list-countdown'
import { ListKicker } from '@/features/lists/components/list-kicker'
import { edgeRun, shapePop, titleFadeIn, whenUnfolding } from '@/features/lists/list-unfold-motion'
import { useTranslate } from '@/lib/i18n/use-translate'
import { unfold, useShouldReduceMotion } from '@/lib/motion'
import {
  getOccasionPaper,
  OCCASION_PAPER_CLASS_NAMES,
  OccasionSlugs,
} from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface ListCardFrameProps {
  title: string
  href: string
  occasion: OccasionTypeSummaryParsed | null
  eventDay: Date | null
  undatedHint: React.ReactNode
  owner: AvatarPerson | null
  corner: React.ReactNode
  isJustCreated: boolean
  children: React.ReactNode
}

export function ListCardFrame({
  title,
  href,
  occasion,
  eventDay,
  undatedHint,
  owner,
  corner,
  isJustCreated,
  children,
}: ListCardFrameProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  const isUnfolding = isJustCreated && !shouldReduceMotion
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  return (
    <motion.li
      {...whenUnfolding(isUnfolding, unfold)}
      className="group/card relative isolate flex min-w-0 flex-col overflow-hidden rounded-[24px] bg-raised text-ink shadow-card transition-[translate,box-shadow,filter] duration-300 ease-soft-out hover:shadow-float hover:brightness-106 motion-safe:hover:-translate-y-1.5 dark:hover:brightness-125"
    >
      <div className={cn('flex grow flex-col', OCCASION_PAPER_CLASS_NAMES[paper].paper)}>
        <div className="flex min-w-0 grow flex-col gap-1.5 px-5 pt-[18px] pb-4">
          <div className="flex min-w-0 items-center gap-2">
            <motion.span
              className="flex size-[18px] shrink-0 items-center justify-center"
              {...whenUnfolding(isUnfolding, shapePop)}
            >
              <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-3.5" />
            </motion.span>
            <p className="min-w-0 flex-1 truncate font-mono text-label uppercase">
              <ListKicker occasion={occasion} eventDay={eventDay} trailing={null} />
            </p>
            {corner}
          </div>
          <motion.h3
            {...whenUnfolding(isUnfolding, titleFadeIn)}
            className="text-[26px] leading-[30px] wrap-anywhere"
          >
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-[24px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus"
            >
              {title}
            </Link>
          </motion.h3>
          {owner === null ? null : <ListCardOwner owner={owner} />}
          {eventDay === null ? (
            undatedHint
          ) : (
            <ListCountdown
              eventDay={eventDay}
              isDueDate={occasionSlug === OccasionSlugs.BIRTH}
              className="text-[21px] leading-6"
            />
          )}
        </div>
        <motion.span {...whenUnfolding(isUnfolding, edgeRun)} className="relative block h-3.5">
          <PaperEdge occasionSlug={occasionSlug} variant={PaperEdgeVariants.BITES} />
        </motion.span>
      </div>
      {children}
    </motion.li>
  )
}

interface ListCardOwnerProps {
  owner: AvatarPerson
}

function ListCardOwner({ owner }: ListCardOwnerProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-sm leading-6 font-semibold">
      <AvatarStack
        people={[owner]}
        maxVisible={1}
        label={t('lists.card.owner')}
        size={AvatarStackSizes.XS}
      />
      <p className="min-w-0 truncate">{t('lists.card.for_owner', { name: owner.name })}</p>
    </div>
  )
}
