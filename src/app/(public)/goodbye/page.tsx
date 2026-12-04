import type { Metadata } from 'next'
import { Goodbye } from '@/features/privacy/components/goodbye'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('privacy.goodbye.metadata_title'), robots: { index: false } }
}

export default function GoodbyePage(): React.JSX.Element {
  return <Goodbye />
}
