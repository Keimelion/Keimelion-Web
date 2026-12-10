'use client'

import { Button } from '@/components/ui/button'
import { useLogout } from '@/features/account/hooks/use-logout'
import { useTranslate } from '@/lib/i18n/use-translate'

interface LogOutButtonProps {
  className?: string | undefined
}

export function LogOutButton({ className }: LogOutButtonProps): React.JSX.Element {
  const t = useTranslate()
  const logout = useLogout()
  return (
    <Button
      variant="ghost"
      isLoading={logout.isPending}
      onClick={() => {
        logout.mutate()
      }}
      className={className}
    >
      {t('common.account_menu.log_out')}
    </Button>
  )
}
