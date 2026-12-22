import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { MobileAffiliateNote } from '@/features/public-list/components/mobile-affiliate-note'
import { RecordListVisit } from '@/features/public-list/components/record-list-visit'
import { PublicListView } from '@/features/public-list/components/public-list-view'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
import type { LoadedPublicList } from '@/features/public-list/load-public-list-page'
import { hasShopLinks } from '@/features/public-list/public-list'
import { appendSearch, toSearch } from '@/lib/append-search'
import type { PageSearchParams } from '@/lib/append-search'
import { buildInspirationPath, buildPublicListPath } from '@/lib/app-paths'
import { localizePath } from '@/lib/i18n/localized-path'
import { getRequestLocale, getServerTranslate } from '@/lib/i18n/server-translate'

const NOINDEX: Metadata['robots'] = { index: false, follow: false }

interface PublicListPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<PageSearchParams>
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
  searchParams,
}: PublicListPageProps): Promise<React.JSX.Element> {
  const { slug } = await params
  const [page, isSignedIn, search] = await Promise.all([
    loadPublicListPage(slug),
    hasServerSession(),
    searchParams,
  ])
  if (page === null) notFound()
  if (page.list.isInspiration) {
    const language = page.list.language ?? (await getRequestLocale())
    const inspirationPath = localizePath(buildInspirationPath(slug), language)
    redirect(appendSearch(inspirationPath, toSearch(search)))
  }
  return (
    <>
      <PublicListView list={page.list} occasion={page.occasion} isSignedIn={isSignedIn} />
      {isSignedIn ? <RecordListVisit slug={slug} /> : null}
      {hasShopLinks(page.list.items) ? <MobileAffiliateNote /> : null}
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
