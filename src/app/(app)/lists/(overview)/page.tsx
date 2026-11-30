import type { Metadata } from 'next'
import { ListsOverviewHeader } from '@/features/lists/components/lists-overview-header'
import { MyLists } from '@/features/lists/components/my-lists'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('lists.overview.title') }
}

export default function ListsPage(): React.JSX.Element {
  return (
    <section className="flex flex-col gap-5 py-6 lg:gap-6 lg:py-10">
      <ListsOverviewHeader />
      <MyLists />
    </section>
  )
}
