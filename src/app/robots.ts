import type { MetadataRoute } from 'next'
import { buildRobots } from '@/features/seo/seo'

const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL ?? ''

export default function robots(): MetadataRoute.Robots {
  return buildRobots(WEB_APP_URL)
}
