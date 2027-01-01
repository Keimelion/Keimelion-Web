import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'

export function notifyProviderLinked(provider: string): void {
  notifySuccess({ title: translate('auth.sign_in_notice.linked', { provider }) })
}

export function notifyProviderUnlinked(provider: string): void {
  notifySuccess({ title: translate('auth.sign_in_notice.unlinked', { provider }) })
}

export function notifyProviderAdded(provider: string): void {
  notifySuccess({ title: translate('auth.sign_in_notice.added', { provider }) })
}

export function notifyPasswordSet(): void {
  notifySuccess({ title: translate('auth.sign_in_notice.password_set') })
}
