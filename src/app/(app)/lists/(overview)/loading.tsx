import { HEADER_OVERLAP_CLASS_NAME } from '@/features/lists/components/lists-grid'
import { ListsSkeleton } from '@/features/lists/components/lists-skeleton'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { cn } from '@/lib/utils'

export default async function ListsLoading(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <div className={cn(HEADER_OVERLAP_CLASS_NAME, 'lg:mx-12')}>
      <ListsSkeleton loadingLabel={t('lists.overview.loading')} />
    </div>
  )
}
