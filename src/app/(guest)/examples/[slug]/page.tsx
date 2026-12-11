import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExampleListView } from '@/features/examples/components/example-list-view'
import { loadOtherExamples } from '@/features/examples/load-other-examples'
import { MobileAffiliateNote } from '@/features/public-list/components/mobile-affiliate-note'
import { loadPublicListPage } from '@/features/public-list/load-public-list-page'
import { hasShopLinks } from '@/features/public-list/public-list'
import { buildExamplePath } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

interface ExamplePageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ExamplePageProps): Promise<Metadata> {
  const { slug } = await params
  const page = await loadPublicListPage(slug).catch(() => null)
  if (page?.list.isInspiration !== true) return {}
  const t = await getServerTranslate()
  const description = page.list.description ?? t('examples.metadata.description')
  return {
    title: page.list.title,
    description,
    openGraph: {
      type: 'website',
      url: buildExamplePath(slug),
      title: page.list.title,
      description,
    },
  }
}

export default async function ExamplePage({
  params,
}: ExamplePageProps): Promise<React.JSX.Element> {
  const { slug } = await params
  const [page, otherExamples] = await Promise.all([
    loadPublicListPage(slug),
    loadOtherExamples(slug),
  ])
  if (page?.list.isInspiration !== true) notFound()
  return (
    <>
      <ExampleListView list={page.list} occasion={page.occasion} otherExamples={otherExamples} />
      {hasShopLinks(page.list.items) ? <MobileAffiliateNote /> : null}
    </>
  )
}
