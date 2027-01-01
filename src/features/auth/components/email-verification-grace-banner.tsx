'use client'

import { AnimatePresence } from 'motion/react'
import { MailIcon } from '@/components/icons'
import { CalloutTones } from '@/components/shared/callout'
import { PageBanner } from '@/components/shared/page-banner'
import { ResendVerificationButton } from '@/features/auth/components/resend-verification-button'
import {
  countGraceDaysLeft,
  hasGracePeriodEnded,
  isLastGraceDay,
} from '@/features/auth/grace-period'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useGraceBannerDismissal } from '@/features/auth/hooks/use-grace-banner-dismissal'
import { useStoredVerificationDeadline } from '@/features/auth/hooks/use-stored-verification-deadline'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useCurrentTime } from '@/lib/use-current-time'

const GRACE_CLOCK_TICK_MS = 60 * 1000

export function EmailVerificationGraceBanner(): React.JSX.Element {
  const storedDeadline = useStoredVerificationDeadline()
  const { isDismissed, dismiss } = useGraceBannerDismissal()
  const isShown = storedDeadline !== null && !isDismissed
  return (
    <AnimatePresence>
      {isShown ? <CurrentUserGraceBanner key="grace-banner" onDismiss={dismiss} /> : null}
    </AnimatePresence>
  )
}

interface CurrentUserGraceBannerProps {
  onDismiss: () => void
}

function CurrentUserGraceBanner({
  onDismiss,
}: CurrentUserGraceBannerProps): React.JSX.Element | null {
  const { data: user } = useCurrentUser()
  const now = useCurrentTime(GRACE_CLOCK_TICK_MS)
  const deadline = user?.emailVerificationDeadlineAt ?? null
  if (user === undefined || deadline === null) return null
  const daysLeft = countGraceDaysLeft(deadline, now)
  if (hasGracePeriodEnded(daysLeft)) return null
  return <GraceBanner email={user.email} daysLeft={daysLeft} onDismiss={onDismiss} />
}

interface GraceBannerProps {
  email: string
  daysLeft: number
  onDismiss: () => void
}

function GraceBanner({ email, daysLeft, onDismiss }: GraceBannerProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <PageBanner
      tone={isLastGraceDay(daysLeft) ? CalloutTones.WARNING : CalloutTones.GLASS}
      title={t('auth.grace_banner.title', { days: daysLeft })}
      icon={MailIcon}
      action={<ResendVerificationButton email={email} />}
      onDismiss={onDismiss}
    >
      <span className="wrap-anywhere">
        {t('auth.grace_banner.description', { days: daysLeft, email })}
      </span>
    </PageBanner>
  )
}
