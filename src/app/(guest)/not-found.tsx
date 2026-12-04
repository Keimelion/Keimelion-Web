import type { Metadata } from 'next'
import { NotFound } from '@/components/shared/not-found'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerTranslate()
  return { title: t('error.not_found.metadata_title') }
}

export default async function GuestNotFoundPage(): Promise<React.JSX.Element> {
  return <NotFound isSignedIn={await hasServerSession()} />
}
