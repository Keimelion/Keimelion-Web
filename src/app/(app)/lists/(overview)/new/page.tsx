import type { Metadata } from 'next'
import { ListsOverview } from '@/features/lists/components/lists-overview'
import { NewListDialog } from '@/features/lists/components/new-list-dialog'
import { parseNewListOccasionTypeId } from '@/features/lists/lists.input-schemas'
import { NEW_LIST_OCCASION_PARAM } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { readSearchParam } from '@/lib/login-return-path'

interface NewListPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('lists.form.create_title') }
}

export default async function NewListPage({
  searchParams,
}: NewListPageProps): Promise<React.JSX.Element> {
  const occasionTypeId = parseNewListOccasionTypeId(
    readSearchParam(await searchParams, NEW_LIST_OCCASION_PARAM),
  )
  return <ListsOverview dialog={<NewListDialog occasionTypeId={occasionTypeId} />} />
}
