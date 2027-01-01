'use client'

import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { formatProviderNames } from '@/features/auth/format-provider-names'
import { useLocale } from '@/lib/i18n/use-locale'
import { useTranslate } from '@/lib/i18n/use-translate'

export function useLoginMethodsSentence(user: CurrentUserDetailParsed): string {
  const t = useTranslate()
  const locale = useLocale()
  if (user.linkedProviders.length === 0) return t('profile.security.log_in_with_password')
  const providers = formatProviderNames(user.linkedProviders, locale)
  if (user.hasPassword) return t('profile.security.log_in_with_both', { providers })
  return t('profile.security.log_in_with_provider', { providers })
}
