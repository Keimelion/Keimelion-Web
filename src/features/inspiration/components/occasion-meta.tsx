import { findLatestUpdate } from '@/features/inspiration/inspiration'
import type { InspirationList } from '@/features/inspiration/inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface OccasionMetaProps {
  lists: readonly InspirationList[]
}

export async function OccasionMeta({
  lists,
}: OccasionMetaProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  const latestUpdate = findLatestUpdate(lists)
  if (latestUpdate === null) return null
  return (
    <p className="font-mono text-[13px] leading-5">
      {[
        t('inspiration.occasion.list_count', { count: lists.length }),
        t('inspiration.occasion.updated', { count: lists.length, date: latestUpdate.getTime() }),
      ].join(t('common.separator'))}
    </p>
  )
}
