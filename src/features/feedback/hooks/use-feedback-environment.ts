'use client'

import { useTheme } from 'next-themes'
import { usePathname } from 'next/navigation'
import { useMemo, useSyncExternalStore } from 'react'
import { describeDevice, resolveFeedbackPage } from '@/features/feedback/feedback'
import type { FeedbackEnvironment } from '@/features/feedback/feedback'
import { useLocale } from '@/lib/i18n/use-locale'

const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? ''

export function useFeedbackEnvironment(): FeedbackEnvironment {
  const pathname = usePathname()
  const locale = useLocale()
  const { resolvedTheme } = useTheme()
  const userAgent = useSyncExternalStore(subscribeToNothing, readUserAgent, readNoUserAgent)
  return useMemo(
    () => ({
      route: pathname,
      page: resolveFeedbackPage(pathname),
      device: describeDevice(userAgent),
      appVersion: APP_VERSION,
      locale,
      theme: resolvedTheme ?? null,
    }),
    [pathname, locale, resolvedTheme, userAgent],
  )
}

function subscribeToNothing(): () => void {
  return () => undefined
}

function readUserAgent(): string {
  return navigator.userAgent
}

function readNoUserAgent(): string {
  return ''
}
