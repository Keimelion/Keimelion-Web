'use client'

import { useState } from 'react'
import { TrashIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { PrivacyActionCard } from '@/features/privacy/components/privacy-action-card'
import { PrivacyCardLayouts } from '@/features/privacy/privacy-card-layouts'
import type { PrivacyCardLayout } from '@/features/privacy/privacy-card-layouts'
import { useTranslate } from '@/lib/i18n/use-translate'
import { DeleteAccountDialog } from './delete-account-dialog'

const NEVER_OPENED = 0

interface DeleteAccountCardProps {
  layout: PrivacyCardLayout
  userId: string
}

export function DeleteAccountCard({ layout, userId }: DeleteAccountCardProps): React.JSX.Element {
  const t = useTranslate()
  const [isOpen, setIsOpen] = useState(false)
  const [openCount, setOpenCount] = useState(NEVER_OPENED)
  const openDialog = (): void => {
    setOpenCount((count) => count + 1)
    setIsOpen(true)
  }
  return (
    <PrivacyActionCard
      layout={layout}
      isDanger
      icon={TrashIcon}
      title={t('profile.privacy.delete_title')}
      description={t('privacy.delete.description')}
      action={
        <>
          <Button
            variant="danger"
            size={layout === PrivacyCardLayouts.PAGE ? 'md' : 'sm'}
            onClick={openDialog}
          >
            {t('privacy.delete.action')}
          </Button>
          {openCount === NEVER_OPENED ? null : (
            <DeleteAccountDialog
              key={openCount}
              open={isOpen}
              onOpenChange={setIsOpen}
              userId={userId}
            />
          )}
        </>
      }
    />
  )
}
