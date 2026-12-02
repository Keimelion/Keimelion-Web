import type { Metadata } from 'next'
import { ListsOverview } from '@/features/lists/components/lists-overview'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('lists.overview.title') }
}

export default function ListsPage(): React.JSX.Element {
  return <ListsOverview dialog={null} />
}
