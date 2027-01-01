'use client'

import { AnimatePresence } from 'motion/react'
import Link from 'next/link'
import { LockIcon } from '@/components/icons'
import { CalloutTones } from '@/components/shared/callout'
import { PageBanner } from '@/components/shared/page-banner'
import { Button } from '@/components/ui/button'
import { formatProviderNames } from '@/features/auth/format-provider-names'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { usePasswordRemovedReminder } from '@/features/auth/hooks/use-password-removed-reminder'
import { AppPaths } from '@/lib/app-paths'
import { useLocale } from '@/lib/i18n/use-locale'
import { useTranslate } from '@/lib/i18n/use-translate'

export function PasswordRemovedBanner(): React.JSX.Element {
  const { isShown, dismiss } = usePasswordRemovedReminder()
  return (
    <AnimatePresence>
      {isShown ? <CurrentUserBanner key="password-removed" onDismiss={dismiss} /> : null}
    </AnimatePresence>
  )
}

interface CurrentUserBannerProps {
  onDismiss: () => void
}

function CurrentUserBanner({ onDismiss }: CurrentUserBannerProps): React.JSX.Element | null {
  const t = useTranslate()
  const locale = useLocale()
  const { data: user } = useCurrentUser()
  if (user === undefined || user.hasPassword || user.linkedProviders.length === 0) return null
  return (
    <PageBanner
      tone={CalloutTones.GLASS}
      title={t('auth.password_removed.title', {
        provider: formatProviderNames(user.linkedProviders, locale),
      })}
      icon={LockIcon}
      action={
        <Button asChild size="sm" className="mt-1 self-start">
          <Link href={AppPaths.SET_PASSWORD}>{t('auth.password_removed.action')}</Link>
        </Button>
      }
      onDismiss={onDismiss}
    >
      {t('auth.password_removed.description')}
    </PageBanner>
  )
}
