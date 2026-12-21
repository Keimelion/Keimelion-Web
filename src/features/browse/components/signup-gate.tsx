'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { buildAuthPathKeepingReturn } from '@/lib/login-return-path'

interface SignupGateProps {
  returnPath: string
}

export function SignupGate({ returnPath }: SignupGateProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col gap-2.5">
      <Button asChild className="w-full">
        <Link href={buildAuthPathKeepingReturn(AppPaths.SIGNUP, returnPath)}>
          {t('browse.gate.sign_up')}
        </Link>
      </Button>
      <Button asChild variant="ghost" className="w-full">
        <Link href={buildAuthPathKeepingReturn(AppPaths.LOGIN, returnPath)}>
          {t('browse.gate.log_in')}
        </Link>
      </Button>
      <p className="text-center text-small text-muted-foreground">{t('browse.gate.note')}</p>
    </div>
  )
}
