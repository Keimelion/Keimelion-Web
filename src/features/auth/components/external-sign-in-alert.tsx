'use client'

import Link from 'next/link'
import { AuthAlert } from '@/features/auth/components/auth-alert'
import type { ExternalSignInFailure } from '@/features/auth/external-sign-in-failure'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'

interface ExternalSignInAlertProps {
  failure: ExternalSignInFailure
  loginHref: string | null
}

export function ExternalSignInAlert({
  failure,
  loginHref,
}: ExternalSignInAlertProps): React.JSX.Element {
  const translateRich = useTranslateRich()
  const renderLogin = (chunks: React.ReactNode[]): React.ReactNode =>
    loginHref === null ? (
      chunks
    ) : (
      <Link
        href={loginHref}
        className="rounded-sm underline underline-offset-2 outline-none focus-ring"
      >
        {chunks}
      </Link>
    )
  return (
    <AuthAlert className="-mb-1 lg:mb-0">
      {translateRich(failure.messageId, {
        provider: failure.providerName,
        login: renderLogin,
        strong: (chunks) => <strong>{chunks}</strong>,
      })}
    </AuthAlert>
  )
}
