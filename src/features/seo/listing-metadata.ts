import type { Metadata } from 'next'
import { buildLocalizedAlternates } from '@/features/seo/alternates'
import type { Locale } from '@/lib/i18n/locale'
import { localizePath } from '@/lib/i18n/localized-path'

const NOINDEX: Metadata['robots'] = { index: false, follow: true }

interface ListingMetadataInput {
  path: string
  locale: Locale
  availableLocales: readonly Locale[]
  title: string
  description: string
}

export function buildListingMetadata({
  path,
  locale,
  availableLocales,
  title,
  description,
}: ListingMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: buildLocalizedAlternates(path, locale, availableLocales),
    openGraph: { type: 'website', url: localizePath(path, locale), title, description },
    ...(availableLocales.includes(locale) ? {} : { robots: NOINDEX }),
  }
}
