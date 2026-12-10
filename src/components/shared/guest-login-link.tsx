'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslate } from '@/lib/i18n/use-translate'
import { buildLoginPath } from '@/lib/login-return-path'

export function GuestLoginLink(): React.JSX.Element {
  const t = useTranslate()
  const pathname = usePathname()
  return (
    <Link
      href={buildLoginPath(pathname)}
      className="touch-target rounded-pill px-2 text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-ink hover:underline focus-ring"
    >
      {t('common.nav.log_in')}
    </Link>
  )
}
