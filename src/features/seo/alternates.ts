import type { Metadata } from 'next'
import { buildExamplePath } from '@/lib/app-paths'
import { DEFAULT_LOCALE, LOCALES, Locales } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'
import { localizePath } from '@/lib/i18n/localized-path'

const X_DEFAULT = 'x-default'
const INSPIRATION_CONTENT_LOCALE: Locale = Locales.FR

export function buildLanguagePaths(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(LOCALES.map((locale) => [locale, localizePath(path, locale)])),
    [X_DEFAULT]: localizePath(path, DEFAULT_LOCALE),
  }
}

export function buildLocalizedAlternates(
  path: string,
  locale: Locale,
): NonNullable<Metadata['alternates']> {
  return { canonical: localizePath(path, locale), languages: buildLanguagePaths(path) }
}

export function buildInspirationCanonicalPath(slug: string): string {
  return localizePath(buildExamplePath(slug), INSPIRATION_CONTENT_LOCALE)
}
