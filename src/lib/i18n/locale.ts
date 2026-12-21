import { LOCALES as API_LOCALES, DEFAULT_LOCALE as API_DEFAULT_LOCALE } from '@keimelion/sdk/enums'
import type { Locale as ApiLocale } from '@keimelion/sdk/enums'

export const LOCALES = API_LOCALES
export type Locale = ApiLocale
export const Locales = { FR: 'fr', EN: 'en' } as const satisfies Record<string, Locale>
export const DEFAULT_LOCALE = API_DEFAULT_LOCALE

export const LOCALE_STORAGE_KEY = 'keimelion.locale'
export const LOCALE_COOKIE_NAME = 'keimelion_locale'
export const PATH_LOCALE_HEADER = 'x-keimelion-path-locale'

export const LOCALE_NATIVE_NAMES: Record<Locale, string> = {
  fr: 'Français',
  en: 'English',
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}
