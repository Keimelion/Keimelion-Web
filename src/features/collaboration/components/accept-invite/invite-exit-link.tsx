'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'

interface InviteExitLinkProps {
  isSignedIn: boolean
}

export function InviteExitLink({ isSignedIn }: InviteExitLinkProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Button asChild variant="light" className="w-full lg:w-fit">
      <Link href={isSignedIn ? AppPaths.LISTS : AppPaths.HOME}>
        {isSignedIn ? t('invites.accept.go_to_lists') : t('invites.accept.go_home')}
      </Link>
    </Button>
  )
}
