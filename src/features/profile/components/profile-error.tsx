'use client'

import { ErrorState } from '@/components/shared/error-state'
import { LogOutButton } from '@/features/account/components/log-out-button'
import { isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ProfileErrorProps {
  error: Error | null
  isRetrying: boolean
  onRetry: () => void
}

export function ProfileError({ error, isRetrying, onRetry }: ProfileErrorProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col items-center gap-5 py-10 lg:py-16">
      <ErrorState
        title={t('profile.error.title')}
        description={
          isConnectionError(error) ? t('profile.error.connection') : t('profile.error.server')
        }
        error={error}
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
      <LogOutButton />
    </div>
  )
}
