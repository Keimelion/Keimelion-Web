import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { parseListId } from '@/features/list-editor/list-editor.input-schemas'
import { QrPrintSheet } from '@/features/share/components/qr-print-sheet'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface ListPrintPageProps {
  params: Promise<{ listId: string }>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('share.print.title') }
}

export default async function ListPrintPage({
  params,
}: ListPrintPageProps): Promise<React.JSX.Element> {
  const listId = parseListId((await params).listId)
  if (listId === null) notFound()
  return <QrPrintSheet listId={listId} />
}
