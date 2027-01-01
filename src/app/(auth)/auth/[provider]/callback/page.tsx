import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExternalCallbackScreen } from '@/features/auth/components/external-callback-screen'
import { isLinkingState } from '@/features/auth/external-sign-in'
import { findOfferedProvider } from '@/features/auth/offered-providers'
import { LegalDocument } from '@/features/legal/components/legal-document'
import { LegalPages } from '@/features/legal/legal-pages'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import type { PageSearchParams } from '@/lib/append-search'
import { readSearchParam } from '@/lib/login-return-path'

const STATE_PARAM = 'state'

interface ExternalCallbackPageProps {
  params: Promise<{ provider: string }>
  searchParams: Promise<PageSearchParams>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('auth.login.title') }
}

export default async function ExternalCallbackPage({
  params,
  searchParams,
}: ExternalCallbackPageProps): Promise<React.JSX.Element> {
  const offeredProvider = findOfferedProvider((await params).provider)
  if (offeredProvider === null) notFound()
  const state = readSearchParam(await searchParams, STATE_PARAM)
  return (
    <ExternalCallbackScreen
      provider={offeredProvider.provider}
      isLinking={isLinkingState(state)}
      legalDocuments={{
        terms: <LegalDocument page={LegalPages.TERMS} />,
        privacy: <LegalDocument page={LegalPages.PRIVACY} />,
      }}
    />
  )
}
