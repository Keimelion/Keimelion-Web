import type { Locale } from '@/lib/i18n/locale'
import { useLocaleStore } from '@/lib/i18n/locale-store'
import { readPathLocale } from '@/lib/i18n/localized-path'

export function getActiveLocale(): Locale {
  return readPathLocale(window.location.pathname) ?? useLocaleStore.getState().locale
}
