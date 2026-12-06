import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AffiliateNote } from '@/features/public-list/components/affiliate-note'
import { InspirationListView } from '@/features/public-list/components/inspiration-list-view'
import { PublicListView } from '@/features/public-list/components/public-list-view'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
import type { LoadedPublicList } from '@/features/public-list/load-public-list-page'
import { hasShopLinks } from '@/features/public-list/public-list'
import { buildPublicListPath } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

const NOINDEX: Metadata['robots'] = { index: false, follow: false }

interface PublicListPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PublicListPageProps): Promise<Metadata> {
  const { slug } = await params
  const page = await findPublicListPageForMetadata(slug)
  if (page === null) return { robots: NOINDEX }
  const t = await getServerTranslate()
  const description = page.list.description ?? t('public_list.metadata.description')
  return {
    title: page.list.title,
    description,
    robots: NOINDEX,
    openGraph: {
      type: 'website',
      url: buildPublicListPath(slug),
      title: page.list.title,
      description,
    },
    twitter: { card: 'summary_large_image', title: page.list.title, description },
  }
}

export default async function PublicListPage({
  params,
}: PublicListPageProps): Promise<React.JSX.Element> {
  const { slug } = await params
  const [page, isSignedIn] = await Promise.all([loadPublicListPage(slug), hasServerSession()])
  if (page === null) notFound()
  return (
    <>
      {page.list.isInspiration ? (
        <InspirationListView list={page.list} occasion={page.occasion} isSignedIn={isSignedIn} />
      ) : (
        <PublicListView list={page.list} occasion={page.occasion} isSignedIn={isSignedIn} />
      )}
      {hasShopLinks(page.list.items) ? <AffiliateNote /> : null}
    </>
  )
}

async function findPublicListPageForMetadata(slug: string): Promise<LoadedPublicList | null> {
  try {
    return await loadPublicListPage(slug)
  } catch {
    return null
  }
}
