'use client'

import { useId } from 'react'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge } from '@/components/shared/paper-edge'
import { AvatarPhoto } from '@/components/shared/avatar-photo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitial } from '@/lib/initial'
import { getInviterName } from '@/features/collaboration/collaboration'
import type { ReceivedInvite } from '@/features/collaboration/collaboration'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import {
  getOccasionPaper,
  getPersonPaper,
  OCCASION_PAPER_CLASS_NAMES,
} from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface InviteCardProps {
  invite: ReceivedInvite
}

export function InviteCard({ invite }: InviteCardProps): React.JSX.Element {
  const titleId = useId()
  const occasionTypesQuery = useOccasionTypes()
  const occasion =
    occasionTypesQuery.data?.find(({ id }) => id === invite.list.occasionTypeId) ?? null
  const occasionSlug = occasion?.slug ?? null
  const paper = getOccasionPaper(occasionSlug)
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-[26px] px-5 pt-5 pb-9 text-ink',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      <InviterLine invite={invite} paper={paper} />
      <h2 id={titleId} className="text-[30px] leading-8 wrap-anywhere">
        {invite.list.title}
      </h2>
      {occasion === null ? null : (
        <p className="flex items-center gap-2 font-mono text-xs">
          <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-4" />
          {occasion.label}
        </p>
      )}
      <span className="absolute inset-x-0 bottom-0 h-[18px]">
        <PaperEdge occasionSlug={occasionSlug} />
      </span>
    </section>
  )
}

interface InviterLineProps {
  invite: ReceivedInvite
  paper: OccasionPaper
}

function InviterLine({ invite, paper }: InviterLineProps): React.JSX.Element {
  const t = useTranslate()
  const translateRich = useTranslateRich()
  const name = getInviterName(invite)
  if (name === null || invite.inviter === null) {
    return <p className="text-[15px]">{t('invites.accept.someone_invited_you')}</p>
  }
  return (
    <p className="flex items-center gap-2 text-[15px]">
      <Avatar className="size-[34px]">
        <AvatarPhoto src={invite.inviter.avatar?.urls.sm ?? null} />
        <AvatarFallback
          className={OCCASION_PAPER_CLASS_NAMES[getPersonPaper(invite.inviter.id, paper)].paper}
        >
          <span aria-hidden="true">{getInitial(name)}</span>
        </AvatarFallback>
      </Avatar>
      <span className="min-w-0 wrap-anywhere">
        {translateRich('invites.accept.invited_you', { name, b: (chunks) => <b>{chunks}</b> })}
      </span>
    </p>
  )
}
