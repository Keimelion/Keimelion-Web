'use client'

import { InviteStatuses, ListUserRoles } from '@keimelion/sdk/enums'
import { AvatarPhoto } from '@/components/shared/avatar-photo'
import { Tag, TagTones } from '@/components/shared/tag'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  getInviteExpiry,
  getListMembers,
  InviteExpiryKinds,
} from '@/features/collaboration/list-members'
import type { InviteExpiry, ListMember } from '@/features/collaboration/list-members'
import type { EditorList } from '@/features/list-editor/list-editor'
import type { MessageId } from '@/lib/i18n/messages'
import type { TranslateFn } from '@/lib/i18n/use-translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getPersonPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { useCurrentTime } from '@/lib/use-current-time'
import { cn } from '@/lib/utils'
import { MemberActions } from './member-actions'

const PENDING_INITIAL = '?'

const EXPIRY_TICK_MS = 60 * 1000

interface ListMembersProps {
  list: EditorList
  currentUserId: string
  paper: OccasionPaper
  canManage: boolean
}

export function ListMembers({
  list,
  currentUserId,
  paper,
  canManage,
}: ListMembersProps): React.JSX.Element {
  const t = useTranslate()
  const now = useCurrentTime(EXPIRY_TICK_MS)
  return (
    <ul
      aria-label={t('collaboration.members.title')}
      className="flex flex-col gap-1 pt-1.5 shadow-[inset_0_1px_0_var(--rule)] lg:gap-2.5"
    >
      {getListMembers(list).map((member) => {
        const expiry = getInviteExpiry(member, now)
        return (
          <li
            key={member.key}
            className="flex min-w-0 items-center gap-3 py-1.5 lg:gap-2.5 lg:py-0 lg:pt-2"
          >
            <MemberAvatar member={member} paper={paper} />
            <MemberIdentity
              member={member}
              expiry={expiry}
              isCurrentUser={member.userId === currentUserId}
            />
            <Tag
              tone={
                expiry?.kind === InviteExpiryKinds.EXPIRED ? TagTones.WARNING : TagTones.NEUTRAL
              }
              className="shrink-0"
            >
              {t(resolveMemberTagId(member, expiry))}
            </Tag>
            {canManage && member.role !== ListUserRoles.OWNER ? (
              <MemberActions listId={list.id} member={member} />
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

interface MemberAvatarProps {
  member: ListMember
  paper: OccasionPaper
}

function MemberAvatar({ member, paper }: MemberAvatarProps): React.JSX.Element {
  return (
    <Avatar className="size-9 lg:size-[30px]">
      <AvatarPhoto src={member.photoUrl} />
      <AvatarFallback
        className={cn(
          'text-[15px] lg:text-[13px]',
          member.userId === null
            ? 'bg-sunken'
            : OCCASION_PAPER_CLASS_NAMES[getPersonPaper(member.userId, paper)].paper,
        )}
      >
        <span aria-hidden="true">{member.userId === null ? PENDING_INITIAL : member.initial}</span>
      </AvatarFallback>
    </Avatar>
  )
}

interface MemberIdentityProps {
  member: ListMember
  expiry: InviteExpiry | null
  isCurrentUser: boolean
}

function MemberIdentity({ member, expiry, isCurrentUser }: MemberIdentityProps): React.JSX.Element {
  const t = useTranslate()
  const isInvite = member.status !== InviteStatuses.ACCEPTED
  const detail = isInvite ? resolveInviteDetail(t, expiry) : member.email
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-[15px] font-bold lg:text-sm lg:font-semibold">
        {isCurrentUser ? t('collaboration.members.you', { name: member.name }) : member.name}
      </span>
      {detail === null ? null : (
        <span
          className={cn(
            'truncate text-[13px] text-muted-foreground',
            isInvite ? 'lg:text-xs' : 'lg:hidden',
          )}
        >
          {detail}
        </span>
      )}
    </span>
  )
}

function resolveInviteDetail(t: TranslateFn, expiry: InviteExpiry | null): string {
  switch (expiry?.kind) {
    case InviteExpiryKinds.EXPIRED:
      return t('collaboration.members.invite_expired')
    case InviteExpiryKinds.UNDER_A_DAY:
      return t('collaboration.members.expires_under_a_day')
    case InviteExpiryKinds.IN_DAYS:
      return t('collaboration.members.expires_in_days', { days: expiry.days })
    default:
      return t('collaboration.members.waiting')
  }
}

function resolveMemberTagId(member: ListMember, expiry: InviteExpiry | null): MessageId {
  if (expiry?.kind === InviteExpiryKinds.EXPIRED) return 'collaboration.members.expired'
  if (member.status === InviteStatuses.PENDING) return 'collaboration.members.pending'
  if (member.role === ListUserRoles.OWNER) return 'collaboration.members.owner'
  return 'collaboration.members.editor'
}
