import type { MetadataRoute } from 'next'
import { loadInspirationEntries } from '@/features/seo/load-inspiration-entries'
import { buildSitemap } from '@/features/seo/seo'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(WEB_APP_URL, await loadInspirationEntries())
}
