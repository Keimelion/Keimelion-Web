'use client'

import { useState } from 'react'
import { CloseIcon, MailIcon } from '@/components/icons'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { MoreMenu, MoreMenuTones } from '@/components/shared/more-menu'
import type { MoreMenuItem } from '@/components/shared/more-menu'
import { useRemoveEditor } from '@/features/collaboration/hooks/use-remove-editor'
import { useResendInvite } from '@/features/collaboration/hooks/use-resend-invite'
import { useRevokeInvite } from '@/features/collaboration/hooks/use-revoke-invite'
import { toListEditor, toPendingInvite } from '@/features/collaboration/list-members'
import type { ListEditor, ListMember, PendingInvite } from '@/features/collaboration/list-members'
import { useTranslate } from '@/lib/i18n/use-translate'

interface MemberActionsProps {
  listId: string
  member: ListMember
}

export function MemberActions({ listId, member }: MemberActionsProps): React.JSX.Element | null {
  const pendingInvite = toPendingInvite(member)
  if (pendingInvite !== null) return <PendingInviteActions listId={listId} invite={pendingInvite} />
  const editor = toListEditor(member)
  if (editor !== null) return <EditorActions listId={listId} editor={editor} />
  return null
}

interface PendingInviteActionsProps {
  listId: string
  invite: PendingInvite
}

function PendingInviteActions({ listId, invite }: PendingInviteActionsProps): React.JSX.Element {
  const t = useTranslate()
  const [isConfirming, setIsConfirming] = useState(false)
  const resend = useResendInvite(listId)
  const revoke = useRevokeInvite(listId)
  const items: readonly MoreMenuItem[] = [
    {
      id: 'resend',
      label: t('collaboration.resend.action'),
      icon: MailIcon,
      tone: MoreMenuTones.DEFAULT,
      onSelect: () => {
        resend.mutate(invite)
      },
    },
    {
      id: 'revoke',
      label: t('collaboration.revoke.action'),
      icon: CloseIcon,
      tone: MoreMenuTones.DANGER,
      onSelect: () => {
        setIsConfirming(true)
      },
    },
  ]
  return (
    <>
      <MoreMenu
        label={t('collaboration.members.options', { name: invite.email })}
        trigger={null}
        items={items}
        footerItem={null}
      />
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={t('collaboration.revoke.title')}
        description={t('collaboration.revoke.description', { email: invite.email })}
        confirmLabel={t('collaboration.revoke.confirm')}
        cancelLabel={null}
        tone={ConfirmTones.DANGER}
        isPending={false}
        onConfirm={() => {
          revoke.mutate(invite)
          setIsConfirming(false)
        }}
      />
    </>
  )
}

interface EditorActionsProps {
  listId: string
  editor: ListEditor
}

function EditorActions({ listId, editor }: EditorActionsProps): React.JSX.Element {
  const t = useTranslate()
  const [isConfirming, setIsConfirming] = useState(false)
  const remove = useRemoveEditor(listId)
  const items: readonly MoreMenuItem[] = [
    {
      id: 'remove',
      label: t('collaboration.remove.action'),
      icon: CloseIcon,
      tone: MoreMenuTones.DANGER,
      onSelect: () => {
        setIsConfirming(true)
      },
    },
  ]
  return (
    <>
      <MoreMenu
        label={t('collaboration.members.options', { name: editor.name })}
        trigger={null}
        items={items}
        footerItem={null}
      />
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={t('collaboration.remove.title', { name: editor.name })}
        description={t('collaboration.remove.description')}
        confirmLabel={t('collaboration.remove.confirm')}
        cancelLabel={null}
        tone={ConfirmTones.DANGER}
        isPending={false}
        onConfirm={() => {
          remove.mutate(editor)
          setIsConfirming(false)
        }}
      />
    </>
  )
}
