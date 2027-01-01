'use client'

import { useState } from 'react'
import { AppLink } from '@/components/shared/app-link'
import { LegalDocumentSheet } from '@/features/legal/components/legal-document-sheet'
import type { OpenLegalDocument } from '@/features/legal/components/legal-document-sheet'
import { LEGAL_PAGE_DETAILS, LegalPages } from '@/features/legal/legal-pages'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

const PRIMARY_MOUSE_BUTTON = 0
const TERMS_LINK_CLASS_NAME =
  'rounded-sm underline underline-offset-2 outline-none hover:text-ink focus-ring'

export interface SignupLegalDocuments {
  terms: React.ReactNode
  privacy: React.ReactNode
}

interface SignupTermsProps {
  legalDocuments: SignupLegalDocuments
  messageId?: MessageId
  providers?: string
}

export function SignupTerms({
  legalDocuments,
  messageId = 'auth.signup.terms',
  providers = '',
}: SignupTermsProps): React.JSX.Element {
  const translateRich = useTranslateRich()
  const [openLegalDocument, setOpenLegalDocument] = useState<OpenLegalDocument | null>(null)
  const renderDocumentLink =
    (legalDocument: OpenLegalDocument) =>
    (chunks: React.ReactNode[]): React.ReactNode => (
      <AppLink
        href={LEGAL_PAGE_DETAILS[legalDocument.page].path}
        className={TERMS_LINK_CLASS_NAME}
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
      <p className="text-center text-sm text-muted-foreground">
        {translateRich(messageId, {
          providers,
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
