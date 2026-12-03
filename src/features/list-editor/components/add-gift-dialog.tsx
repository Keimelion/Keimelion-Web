'use client'

import Link from 'next/link'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface AddGiftDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddGiftDialog({ open, onOpenChange }: AddGiftDialogProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('lists.editor.add_gift')}
      description={t('lists.editor.add_gift_soon')}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        <Button
          variant="ghost"
          onClick={() => {
            onOpenChange(false)
          }}
        >
          {t('common.dialog.close')}
        </Button>
      }
    >
      <Link
        href={AppPaths.BROWSE}
        className="touch-target w-fit text-sm font-bold text-brand underline underline-offset-4"
      >
        {t('lists.editor.add_gift_ideas')}
      </Link>
    </ResponsiveDialog>
  )
}
