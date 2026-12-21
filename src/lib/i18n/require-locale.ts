import { notFound } from 'next/navigation'
import { isLocale } from '@/lib/i18n/locale'
import type { Locale } from '@/lib/i18n/locale'

export interface LocaleParams {
  locale: string
}

export function requireLocale({ locale }: LocaleParams): Locale {
  if (!isLocale(locale)) notFound()
  return locale
}
