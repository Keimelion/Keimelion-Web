'use client'

import { Button } from '@/components/ui/button'
import { useLogout } from '@/features/account/hooks/use-logout'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const OUTLINE_ON_HOVER_CLASS_NAME =
  'hover:bg-transparent hover:text-danger hover:shadow-[inset_0_0_0_1.5px_var(--danger)]'

interface LogOutButtonProps {
  className?: string | undefined
}

export function LogOutButton({ className }: LogOutButtonProps): React.JSX.Element {
  const t = useTranslate()
  const logout = useLogout()
  return (
    <Button
      variant="danger"
      isLoading={logout.isPending}
      onClick={() => {
        logout.mutate()
      }}
      className={cn(OUTLINE_ON_HOVER_CLASS_NAME, className)}
    >
      {t('common.account_menu.log_out')}
    </Button>
  )
}
