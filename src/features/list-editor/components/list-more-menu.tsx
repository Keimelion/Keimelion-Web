'use client'

import { useState } from 'react'
import { CloseIcon, CopyIcon, EditIcon, MoreIcon } from '@/components/icons'
import { MoreMenu, MoreMenuTones } from '@/components/shared/more-menu'
import type { MoreMenuItem } from '@/components/shared/more-menu'
import { Button } from '@/components/ui/button'
import { LeaveListDialog } from '@/features/collaboration/components/leave-list-dialog'
import { useFeedbackMenuItem } from '@/features/feedback/hooks/use-feedback-menu-item'
import { EditorRoles } from '@/features/list-editor/list-editor'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { DuplicateListDialog } from '@/features/lists/components/duplicate-list-dialog'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { TranslateFn } from '@/lib/i18n/use-translate'

const ListMenuDialogs = {
  DUPLICATE: 'duplicate',
  LEAVE: 'leave',
} as const

type ListMenuDialog = (typeof ListMenuDialogs)[keyof typeof ListMenuDialogs]

interface ListMoreMenuProps {
  list: EditorList
  role: EditorRole
  onOpenSettings: () => void
}

export function ListMoreMenu({ list, role, onOpenSettings }: ListMoreMenuProps): React.JSX.Element {
  const t = useTranslate()
  const [openDialog, setOpenDialog] = useState<ListMenuDialog | null>(null)
  const feedbackItem = useFeedbackMenuItem()
  const closeDialog = (): void => {
    setOpenDialog(null)
  }
  return (
    <>
      <MoreMenu
        label={t('lists.editor.more_options')}
        trigger={
          <Button variant="light" size="icon-sm" className="size-10">
            <MoreIcon />
            <span className="sr-only">{t('lists.editor.more_options')}</span>
          </Button>
        }
        items={buildMenuItems({ role, onOpenSettings, openDialog: setOpenDialog, t })}
        footerItem={feedbackItem}
      />
      {openDialog === ListMenuDialogs.DUPLICATE ? (
        <DuplicateListDialog listId={list.id} listTitle={list.title} onClose={closeDialog} />
      ) : null}
      {openDialog === ListMenuDialogs.LEAVE ? (
        <LeaveListDialog listId={list.id} listTitle={list.title} onClose={closeDialog} />
      ) : null}
    </>
  )
}

interface ListMenuItemsInput {
  role: EditorRole
  onOpenSettings: () => void
  openDialog: (dialog: ListMenuDialog) => void
  t: TranslateFn
}

function buildMenuItems({
  role,
  onOpenSettings,
  openDialog,
  t,
}: ListMenuItemsInput): MoreMenuItem[] {
  const settingsItem: MoreMenuItem = {
    id: 'settings',
    label: t('lists.editor.settings'),
    icon: EditIcon,
    tone: MoreMenuTones.DEFAULT,
    onSelect: onOpenSettings,
  }
  const duplicateItem: MoreMenuItem = {
    id: ListMenuDialogs.DUPLICATE,
    label: t('lists.duplicate.menu'),
    icon: CopyIcon,
    tone: MoreMenuTones.DEFAULT,
    onSelect: () => {
      openDialog(ListMenuDialogs.DUPLICATE)
    },
  }
  const leaveItem: MoreMenuItem = {
    id: ListMenuDialogs.LEAVE,
    label: t('collaboration.leave.action'),
    icon: CloseIcon,
    tone: MoreMenuTones.DANGER,
    onSelect: () => {
      openDialog(ListMenuDialogs.LEAVE)
    },
  }
  return [settingsItem, duplicateItem, ...(role === EditorRoles.EDITOR ? [leaveItem] : [])]
}
