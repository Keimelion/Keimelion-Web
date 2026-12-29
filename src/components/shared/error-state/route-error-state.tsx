'use client'

import { useEffect } from 'react'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ErrorState } from './error-state'

interface RouteErrorStateProps {
  error: Error & { digest?: string }
  retry: () => void
}

export function RouteErrorState({ error, retry }: RouteErrorStateProps): React.JSX.Element {
  const t = useTranslate()

  useEffect(() => {
    console.error('Route segment error:', error)
  }, [error])

  return (
    <div className="mx-auto flex w-full max-w-tablet flex-1 flex-col justify-center py-10">
      <ErrorState
        title={t('error.title')}
        description={t('error.description')}
        error={error}
        isRetrying={false}
        onRetry={retry}
      />
    </div>
  )
}
