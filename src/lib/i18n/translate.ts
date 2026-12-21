import { createIntl } from 'react-intl'
import { getActiveLocale } from '@/lib/i18n/active-locale'
import { DEFAULT_LOCALE } from '@/lib/i18n/locale'
import { MESSAGES, type MessageId } from '@/lib/i18n/messages'

export function translate(id: MessageId, values?: Record<string, string | number>): string {
  const locale = getActiveLocale()
  const intl = createIntl({ locale, defaultLocale: DEFAULT_LOCALE, messages: MESSAGES[locale] })
  return intl.formatMessage({ id }, values)
}
