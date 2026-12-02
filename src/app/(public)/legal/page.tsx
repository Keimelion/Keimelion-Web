import type { Metadata } from 'next'
import { LegalScreen } from '@/features/legal/components/legal-screen'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('legal.title'), description: t('legal.description') }
}

export default function LegalIndexPage(): React.JSX.Element {
  return <LegalScreen currentPage={null} />
}
