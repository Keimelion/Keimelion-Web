'use client'

import { InviteEditorForm } from '@/features/collaboration/components/invite-editor-form'
import { ListMembers } from '@/features/collaboration/components/list-members'
import { hasFreeEditorSeat } from '@/features/collaboration/list-members'
import { EditorRoles } from '@/features/list-editor/list-editor'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface ListCollaborationProps {
  list: EditorList
  role: EditorRole
  currentUserId: string
  paper: OccasionPaper
}

export function ListCollaboration({
  list,
  role,
  currentUserId,
  paper,
}: ListCollaborationProps): React.JSX.Element {
  const isOwner = role === EditorRoles.OWNER
  return (
    <div className="flex flex-col gap-3.5">
      {isOwner ? <InviteSection list={list} /> : <OwnerOnlyNote />}
      <ListMembers list={list} currentUserId={currentUserId} paper={paper} canManage={isOwner} />
    </div>
  )
}

interface InviteSectionProps {
  list: EditorList
}

function InviteSection({ list }: InviteSectionProps): React.JSX.Element {
  const t = useTranslate()
  if (hasFreeEditorSeat(list)) return <InviteEditorForm listId={list.id} />
  return (
    <div className="flex flex-col gap-1">
      <p className="text-[15px] font-bold lg:text-sm">{t('collaboration.invite.label')}</p>
      <p className="text-[13px] leading-[18px] text-muted-foreground">
        {t('collaboration.invite.seat_taken')}
      </p>
    </div>
  )
}

function OwnerOnlyNote(): React.JSX.Element {
  const t = useTranslate()
  return (
    <p className="text-[13px] leading-[18px] text-muted-foreground">
      {t('collaboration.invite.owner_only')}
    </p>
  )
}
