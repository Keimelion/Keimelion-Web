import type { MetadataRoute } from 'next'
import { loadExampleSlugs } from '@/features/seo/load-example-slugs'
import { buildSitemap } from '@/features/seo/seo'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(WEB_APP_URL, await loadExampleSlugs())
}
