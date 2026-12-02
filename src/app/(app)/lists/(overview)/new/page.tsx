import type { Metadata } from 'next'
import { ListsOverview } from '@/features/lists/components/lists-overview'
import { NewListDialog } from '@/features/lists/components/new-list-dialog'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('lists.form.create_title') }
}

export default function NewListPage(): React.JSX.Element {
  return <ListsOverview dialog={<NewListDialog />} />
}
