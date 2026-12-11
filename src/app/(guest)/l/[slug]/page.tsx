import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { MobileAffiliateNote } from '@/features/public-list/components/mobile-affiliate-note'
import { RecordListVisit } from '@/features/public-list/components/record-list-visit'
import { PublicListView } from '@/features/public-list/components/public-list-view'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
import type { LoadedPublicList } from '@/features/public-list/load-public-list-page'
import { hasShopLinks, hideReservations } from '@/features/public-list/public-list'
import { appendSearch } from '@/lib/append-search'
import { buildExamplePath, buildPublicListPath, GUEST_PREVIEW_PARAM } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

const NOINDEX: Metadata['robots'] = { index: false, follow: false }

interface PublicListPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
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
    redirect(appendSearch(buildExamplePath(slug), toSearch(search)))
  }
  const list = search[GUEST_PREVIEW_PARAM] === undefined ? page.list : hideReservations(page.list)
  return (
    <>
      <PublicListView list={list} occasion={page.occasion} isSignedIn={isSignedIn} />
      {isSignedIn ? <RecordListVisit slug={slug} /> : null}
      {hasShopLinks(page.list.items) ? <MobileAffiliateNote /> : null}
    </>
  )
}

function toSearch(searchParams: Record<string, string | string[] | undefined>): string {
  const search = new URLSearchParams()
  for (const [name, value] of Object.entries(searchParams)) {
    if (typeof value === 'string') search.set(name, value)
  }
  return search.toString()
}

async function findPublicListPageForMetadata(slug: string): Promise<LoadedPublicList | null> {
  try {
    return await loadPublicListPage(slug)
  } catch {
    return null
  }
}
