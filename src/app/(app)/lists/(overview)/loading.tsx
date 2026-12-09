import { ListsOverviewHeader } from '@/features/lists/components/lists-overview-header'
import { ListsSkeleton } from '@/features/lists/components/lists-skeleton'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export default async function ListsLoading(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <section className="flex flex-col gap-5 py-6 lg:gap-6 lg:py-10">
      <ListsOverviewHeader />
      <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
      </div>
    </section>
  )
}
