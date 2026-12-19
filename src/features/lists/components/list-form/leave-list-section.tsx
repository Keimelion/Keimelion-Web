'use client'

import { useState } from 'react'
import { LeaveListDialog } from '@/features/collaboration/components/leave-list-dialog'
import { useTranslate } from '@/lib/i18n/use-translate'
import { DangerZoneButton } from './danger-zone-button'

interface LeaveListSectionProps {
  listId: string
  listTitle: string
}

export function LeaveListSection({ listId, listTitle }: LeaveListSectionProps): React.JSX.Element {
  const t = useTranslate()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  return (
    <>
      <DangerZoneButton
        label={t('collaboration.leave.action')}
        hint={t('lists.form.leave_hint')}
        onClick={() => {
          setIsConfirmOpen(true)
        }}
      />
      {isConfirmOpen ? (
        <LeaveListDialog
          listId={listId}
          listTitle={listTitle}
          onClose={() => {
            setIsConfirmOpen(false)
          }}
        />
      ) : null}
    </>
  )
}
