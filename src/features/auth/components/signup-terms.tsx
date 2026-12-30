'use client'

import { useState } from 'react'
import { AppLink } from '@/components/shared/app-link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { LegalDocumentSheet } from '@/features/legal/components/legal-document-sheet'
import type { OpenLegalDocument } from '@/features/legal/components/legal-document-sheet'
import { LEGAL_PAGE_DETAILS, LegalPages } from '@/features/legal/legal-pages'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

const PRIMARY_MOUSE_BUTTON = 0

export interface SignupLegalDocuments {
  terms: React.ReactNode
  privacy: React.ReactNode
}

interface SignupTermsProps {
  messageId: MessageId
  legalDocuments: SignupLegalDocuments
}

export function SignupTerms({ messageId, legalDocuments }: SignupTermsProps): React.JSX.Element {
  const translateRich = useTranslateRich()
  const [openLegalDocument, setOpenLegalDocument] = useState<OpenLegalDocument | null>(null)
  const renderDocumentLink =
    (legalDocument: OpenLegalDocument) =>
    (chunks: React.ReactNode[]): React.ReactNode => (
      <AppLink
        href={LEGAL_PAGE_DETAILS[legalDocument.page].path}
        className={INLINE_LINK_CLASS_NAME}
        onClick={(event) => {
          if (isOpeningElsewhere(event)) return
          event.preventDefault()
          setOpenLegalDocument(legalDocument)
        }}
      >
        {chunks}
      </AppLink>
    )
  return (
    <>
      <p className="text-small text-muted-foreground">
        {translateRich(messageId, {
          terms: renderDocumentLink({ page: LegalPages.TERMS, content: legalDocuments.terms }),
          privacy: renderDocumentLink({
            page: LegalPages.PRIVACY,
            content: legalDocuments.privacy,
          }),
        })}
      </p>
      <LegalDocumentSheet
        legalDocument={openLegalDocument}
        onClose={() => {
          setOpenLegalDocument(null)
        }}
      />
    </>
  )
}

function isOpeningElsewhere(event: React.MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button !== PRIMARY_MOUSE_BUTTON ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
}
