import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalScreen } from '@/features/legal/components/legal-screen'
import { LEGAL_PAGES, LEGAL_PAGE_DETAILS, isLegalPage } from '@/features/legal/legal-pages'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export const dynamicParams = false

interface LegalPageProps {
  params: Promise<{ page: string }>
}

export function generateStaticParams(): { page: string }[] {
  return LEGAL_PAGES.map((page) => ({ page }))
}

export async function generateMetadata({ params }: LegalPageProps): Promise<Metadata> {
  const { page } = await params
  if (!isLegalPage(page)) return {}
  const t = await getServerTranslate()
  return {
    title: t(LEGAL_PAGE_DETAILS[page].titleId),
    description: t(LEGAL_PAGE_DETAILS[page].descriptionId),
  }
}

export default async function LegalPage({ params }: LegalPageProps): Promise<React.JSX.Element> {
  const { page } = await params
  if (!isLegalPage(page)) notFound()
  return <LegalScreen currentPage={page} />
}
