'use client'

import { InviteStatuses, ListUserRoles } from '@keimelion/sdk/enums'
import { Tag, TagTones } from '@/components/shared/tag'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getListMembers } from '@/features/collaboration/list-members'
import type { ListMember } from '@/features/collaboration/list-members'
import type { EditorList } from '@/features/list-editor/list-editor'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getPersonPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'
import { MemberActions } from './member-actions'

const PENDING_INITIAL = '?'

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
  return (
    <ul
      aria-label={t('collaboration.members.title')}
      className="flex flex-col gap-1 pt-1.5 shadow-[inset_0_1px_0_var(--rule)] lg:gap-2.5"
    >
      {getListMembers(list).map((member) => (
        <li
          key={member.key}
          className="flex min-w-0 items-center gap-3 py-1.5 lg:gap-2.5 lg:py-0 lg:pt-2"
        >
          <MemberAvatar member={member} paper={paper} />
          <MemberIdentity member={member} isCurrentUser={member.userId === currentUserId} />
          <Tag tone={TagTones.NEUTRAL} className="shrink-0">
            {t(resolveMemberTagId(member))}
          </Tag>
          {canManage && member.role !== ListUserRoles.OWNER ? (
            <MemberActions listId={list.id} member={member} />
          ) : null}
        </li>
      ))}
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
  isCurrentUser: boolean
}

function MemberIdentity({ member, isCurrentUser }: MemberIdentityProps): React.JSX.Element {
  const t = useTranslate()
  const detail =
    member.status === InviteStatuses.PENDING ? t('collaboration.members.waiting') : member.email
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-[15px] font-bold lg:text-sm lg:font-semibold">
        {isCurrentUser ? t('collaboration.members.you', { name: member.name }) : member.name}
      </span>
      {detail === null ? null : (
        <span className="truncate text-[13px] text-muted-foreground lg:hidden">{detail}</span>
      )}
    </span>
  )
}

function resolveMemberTagId(member: ListMember): MessageId {
  if (member.status === InviteStatuses.PENDING) return 'collaboration.members.pending'
  if (member.role === ListUserRoles.OWNER) return 'collaboration.members.owner'
  return 'collaboration.members.editor'
}
