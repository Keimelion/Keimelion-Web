import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ListEditor } from '@/features/list-editor/components/list-editor'
import { parseListId } from '@/features/list-editor/list-editor.input-schemas'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface ListEditorPageProps {
  params: Promise<{ listId: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('lists.editor.title') }
}

export default async function ListEditorPage({
  params,
}: ListEditorPageProps): Promise<React.JSX.Element> {
  const listId = parseListId((await params).listId)
  if (listId === null) notFound()
  return <ListEditor listId={listId} />
}
