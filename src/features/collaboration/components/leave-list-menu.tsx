'use client'

import { useState } from 'react'
import { CloseIcon, MoreIcon } from '@/components/icons'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { MoreMenu, MoreMenuTones } from '@/components/shared/more-menu'
import { Button } from '@/components/ui/button'
import { useLeaveList } from '@/features/collaboration/hooks/use-leave-list'
import { useFeedbackMenuItem } from '@/features/feedback/hooks/use-feedback-menu-item'
import { useTranslate } from '@/lib/i18n/use-translate'

interface LeaveListMenuProps {
  listId: string
  listTitle: string
}

export function LeaveListMenu({ listId, listTitle }: LeaveListMenuProps): React.JSX.Element {
  const t = useTranslate()
  const [isConfirming, setIsConfirming] = useState(false)
  const leave = useLeaveList()
  const feedbackItem = useFeedbackMenuItem()
  return (
    <>
      <MoreMenu
        label={t('collaboration.leave.menu')}
        trigger={
          <Button variant="light" size="icon-sm" className="size-10">
            <MoreIcon />
            <span className="sr-only">{t('collaboration.leave.menu')}</span>
          </Button>
        }
        items={[
          {
            id: 'leave',
            label: t('collaboration.leave.action'),
            icon: CloseIcon,
            tone: MoreMenuTones.DANGER,
            onSelect: () => {
              setIsConfirming(true)
            },
          },
        ]}
        footerItem={feedbackItem}
      />
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={t('collaboration.leave.title', { list: listTitle })}
        description={t('collaboration.leave.description')}
        confirmLabel={t('collaboration.leave.confirm')}
        cancelLabel={null}
        tone={ConfirmTones.DANGER}
        isPending={leave.isPending || leave.isSuccess}
        onConfirm={() => {
          leave.mutate(
            { listId, listTitle },
            {
              onError: () => {
                setIsConfirming(false)
              },
            },
          )
        }}
      />
    </>
  )
}
