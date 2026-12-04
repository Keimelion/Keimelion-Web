'use client'

import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { EmailPreferences } from '@/features/profile/components/email-preferences'
import { useTranslate } from '@/lib/i18n/use-translate'
import { CurrentUserBoundary } from './current-user-boundary'

export function EmailPreferencesScreen(): React.JSX.Element {
  const t = useTranslate()
  return (
    <CurrentUserBoundary
      skeleton={
        <div role="status">
          <span className="sr-only">{t('profile.loading')}</span>
          <Skeleton className="h-52 rounded-card" />
        </div>
      }
    >
      {(user) => (
        <Card className="p-5">
          <EmailPreferences user={user} />
        </Card>
      )}
    </CurrentUserBoundary>
  )
}
