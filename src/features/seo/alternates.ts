import type { Metadata } from 'next'
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'
import { localizePath } from '@/lib/i18n/localized-path'

const X_DEFAULT = 'x-default'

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
