import { ListsOverviewHeader } from '@/features/lists/components/lists-overview-header'
import { ListsSkeleton } from '@/features/lists/components/lists-skeleton'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export default async function ListsLoading(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section className="flex flex-col gap-5 py-6 lg:gap-10 lg:px-12 lg:pt-8">
      <ListsOverviewHeader />
      <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
    </section>
  )
}
