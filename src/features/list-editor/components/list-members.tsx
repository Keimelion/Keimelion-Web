'use client'

import { InviteStatuses, ListUserRoles } from '@keimelion/sdk/enums'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tag, TagTones } from '@/components/shared/tag'
import type { EditorList } from '@/features/list-editor/list-editor'
import { getListMembers } from '@/features/list-editor/list-members'
import type { ListMember } from '@/features/list-editor/list-members'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getPersonPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const PENDING_INITIAL = '?'

interface ListMembersProps {
  list: EditorList
  currentUserId: string
  paper: OccasionPaper
}

export function ListMembers({ list, currentUserId, paper }: ListMembersProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ul
      aria-label={t('lists.editor.members')}
      className="flex flex-col gap-2.5 pt-1.5 shadow-[inset_0_1px_0_var(--rule)]"
    >
      {getListMembers(list).map((member) => (
        <li key={member.key} className="flex min-w-0 items-center gap-2.5 pt-2">
          <Avatar className="size-[30px]">
            <AvatarFallback
              className={cn(
                'text-[13px]',
                member.userId === null
                  ? 'bg-sunken'
                  : OCCASION_PAPER_CLASS_NAMES[getPersonPaper(member.userId, paper)].paper,
              )}
            >
              <span aria-hidden="true">
                {member.userId === null ? PENDING_INITIAL : member.initial}
              </span>
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
            {member.userId === currentUserId
              ? t('lists.editor.member_you', { name: member.name })
              : member.name}
          </span>
          <Tag tone={TagTones.NEUTRAL}>{t(resolveMemberTagId(member))}</Tag>
        </li>
      ))}
    </ul>
  )
}

function resolveMemberTagId(member: ListMember): MessageId {
  if (member.status === InviteStatuses.PENDING) return 'lists.editor.member_pending'
  if (member.role === ListUserRoles.OWNER) return 'lists.editor.member_owner'
  return 'lists.editor.member_editor'
}
