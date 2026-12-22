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

type Alternates = NonNullable<Metadata['alternates']>

export function buildLocalizedAlternates(
  path: string,
  locale: Locale,
  availableLocales: readonly Locale[] = LOCALES,
): Alternates {
  const canonical = localizePath(path, locale)
  if (!isAvailableInEveryLocale(availableLocales)) return { canonical }
  return { canonical, languages: buildLanguagePaths(path) }
}

export function buildSingleLanguageAlternates(path: string, language: Locale): Alternates {
  const canonical = localizePath(path, language)
  return { canonical, languages: { [language]: canonical, [X_DEFAULT]: canonical } }
}

export function isAvailableInEveryLocale(availableLocales: readonly Locale[]): boolean {
  return LOCALES.every((locale) => availableLocales.includes(locale))
}
