'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import { LEGAL_PAGE_DETAILS } from '@/features/legal/legal-pages'
import type { LegalPage } from '@/features/legal/legal-pages'
import { useTranslate } from '@/lib/i18n/use-translate'

export interface OpenLegalDocument {
  page: LegalPage
  content: React.ReactNode
}

interface LegalDocumentSheetProps {
  legalDocument: OpenLegalDocument | null
  onClose: () => void
}

export function LegalDocumentSheet({
  legalDocument,
  onClose,
}: LegalDocumentSheetProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ResponsiveDialog
      open={legalDocument !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={legalDocument === null ? '' : t(LEGAL_PAGE_DETAILS[legalDocument.page].titleId)}
      description={null}
      size={ResponsiveDialogSizes.DEFAULT}
      footer={
        <Button variant="ghost" onClick={onClose}>
          {t('common.dialog.close')}
        </Button>
      }
    >
      {legalDocument?.content}
    </ResponsiveDialog>
  )
}
