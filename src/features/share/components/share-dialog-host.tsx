'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { QrDialog } from '@/features/share/components/qr-dialog'
import { ShareLinkCard } from '@/features/share/components/share-link-card'
import { canShareNatively } from '@/features/share/share'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

export const ShareDialogs = {
  LINK: 'link',
  QR_CODE: 'qr-code',
} as const

export type ShareDialog = (typeof ShareDialogs)[keyof typeof ShareDialogs]

interface ShareDialogHostProps {
  openDialog: ShareDialog | null
  list: EditorList
  role: EditorRole
  occasionSlug: string | null
  collaboration: React.ReactNode
  onOpenDialog: (dialog: ShareDialog) => void
  onClose: () => void
}

export function ShareDialogHost({
  openDialog,
  list,
  role,
  occasionSlug,
  collaboration,
  onOpenDialog,
  onClose,
}: ShareDialogHostProps): React.JSX.Element | null {
  if (openDialog === ShareDialogs.QR_CODE) {
    return <QrDialog list={list} occasionSlug={occasionSlug} onClose={onClose} />
  }
  if (openDialog === ShareDialogs.LINK) {
    return (
      <ShareSheet
        list={list}
        role={role}
        occasionSlug={occasionSlug}
        collaboration={collaboration}
        onOpenQrCode={() => {
          onOpenDialog(ShareDialogs.QR_CODE)
        }}
        onClose={onClose}
      />
    )
  }
  return null
}

interface ShareSheetProps {
  list: EditorList
  role: EditorRole
  occasionSlug: string | null
  collaboration: React.ReactNode
  onOpenQrCode: () => void
  onClose: () => void
}

function ShareSheet({
  list,
  role,
  occasionSlug,
  collaboration,
  onOpenQrCode,
  onClose,
}: ShareSheetProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t('share.sheet.title')}
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      <ShareLinkCard
        list={list}
        role={role}
        paper={getOccasionPaper(occasionSlug)}
        hasNativeShare={canShareNatively()}
        onOpenQrCode={onOpenQrCode}
      />
      <div className="mt-[18px]">{collaboration}</div>
    </ResponsiveDialog>
  )
}
