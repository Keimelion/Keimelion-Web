import type { MetadataRoute } from 'next'
import { getServerTranslate } from '@/lib/i18n/server-translate'

const ICON_PNG_TYPE = 'image/png'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = await getServerTranslate()
  return {
    name: t('common.app_name'),
    short_name: t('common.app_name'),
    description: t('common.metadata.description'),
    start_url: '/',
    display: 'standalone',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: ICON_PNG_TYPE, purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: ICON_PNG_TYPE, purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: ICON_PNG_TYPE, purpose: 'maskable' },
    ],
  }
}
