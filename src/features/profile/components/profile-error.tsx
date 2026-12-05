'use client'

import { ErrorState } from '@/components/shared/error-state'
import { useLogout } from '@/features/account/hooks/use-logout'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ProfileErrorProps {
  error: Error | null
  isRetrying: boolean
  onRetry: () => void
}

export function ProfileError({ error, isRetrying, onRetry }: ProfileErrorProps): React.JSX.Element {
  const t = useTranslate()
  const logout = useLogout()
  return (
    <div className="flex flex-col items-center py-10 lg:py-16">
      <ErrorState
        title={t('profile.error.title')}
        description={
          isConnectionError(error) ? t('profile.error.connection') : t('profile.error.server')
        }
        error={error}
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
      <button
        type="button"
        disabled={logout.isPending}
        onClick={() => {
          logout.mutate()
        }}
        className="touch-target w-fit cursor-pointer rounded-pill text-sm font-bold text-ink underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50"
      >
        {t('common.account_menu.log_out')}
      </button>
    </div>
  )
}
