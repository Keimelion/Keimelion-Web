'use client'

import Link from 'next/link'
import { INLINE_AUTH_LINK_CLASS_NAME } from '@/features/auth/components/auth-link-styles'
import type { OpenLegalDocument } from '@/features/legal/components/legal-document-sheet'
import { LEGAL_PAGE_DETAILS, LegalPages } from '@/features/legal/legal-pages'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

const PRIMARY_MOUSE_BUTTON = 0

export interface SignupLegalDocuments {
  terms: React.ReactNode
  privacy: React.ReactNode
}

interface SignupTermsProps {
  legalDocuments: SignupLegalDocuments
  onOpenDocument: (legalDocument: OpenLegalDocument) => void
}

export function SignupTerms({
  legalDocuments,
  onOpenDocument,
}: SignupTermsProps): React.JSX.Element {
  const translateRich = useTranslateRich()
  const renderDocumentLink =
    (legalDocument: OpenLegalDocument) =>
    (chunks: React.ReactNode[]): React.ReactNode => (
      <Link
        href={LEGAL_PAGE_DETAILS[legalDocument.page].path}
        className={INLINE_AUTH_LINK_CLASS_NAME}
        onClick={(event) => {
          if (isOpeningElsewhere(event)) return
          event.preventDefault()
          onOpenDocument(legalDocument)
        }}
      >
        {chunks}
      </Link>
    )
  return (
    <p className="text-small text-muted-foreground">
      {translateRich('auth.signup.terms', {
        terms: renderDocumentLink({ page: LegalPages.TERMS, content: legalDocuments.terms }),
        privacy: renderDocumentLink({ page: LegalPages.PRIVACY, content: legalDocuments.privacy }),
      })}
    </p>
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
