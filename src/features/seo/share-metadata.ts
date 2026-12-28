import type { Metadata } from 'next'
import { PUBLIC_LIST_OG_IMAGE_SIZE } from '@/features/public-list/og-image/public-list-og-image'
import { AppPaths } from '@/lib/app-paths'
import type { Locale } from '@/lib/i18n/locale'
import { localizePath } from '@/lib/i18n/localized-path'

interface ShareMetadataInput {
  path: string
  locale: Locale
  title: string
  description: string
}

export function buildShareMetadata({
  path,
  locale,
  title,
  description,
}: ShareMetadataInput): NonNullable<Metadata['openGraph']> {
  return {
    type: 'website',
    url: localizePath(path, locale),
    title,
    description,
    images: [{ url: localizePath(AppPaths.SHARE_IMAGE, locale), ...PUBLIC_LIST_OG_IMAGE_SIZE }],
  }
}
