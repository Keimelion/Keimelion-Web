'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'
import { buildLoginPath } from '@/lib/login-return-path'

export function GuestLoginLink(): React.JSX.Element {
  const t = useTranslate()
  const pathname = usePathname()
  return (
    <Button asChild size="sm">
      <Link href={buildLoginPath(pathname)}>{t('common.nav.log_in')}</Link>
    </Button>
  )
}
