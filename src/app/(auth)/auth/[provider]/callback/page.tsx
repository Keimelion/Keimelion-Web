import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExternalCallbackScreen } from '@/features/auth/components/external-callback-screen'
import { findOfferedProvider } from '@/features/auth/offered-providers'
import { LegalDocument } from '@/features/legal/components/legal-document'
import { LegalPages } from '@/features/legal/legal-pages'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface ExternalCallbackPageProps {
  params: Promise<{ provider: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('auth.login.title') }
}

export default async function ExternalCallbackPage({
  params,
}: ExternalCallbackPageProps): Promise<React.JSX.Element> {
  const offeredProvider = findOfferedProvider((await params).provider)
  if (offeredProvider === null) notFound()
  return (
    <ExternalCallbackScreen
      offeredProvider={offeredProvider}
      legalDocuments={{
        terms: <LegalDocument page={LegalPages.TERMS} />,
        privacy: <LegalDocument page={LegalPages.PRIVACY} />,
      }}
    />
  )
}
