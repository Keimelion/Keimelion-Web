'use client'

import { Skeleton } from '@/components/ui/skeleton'
import { CurrentUserBoundary } from '@/features/profile/components/current-user-boundary'
import { PrivacyCardLayouts } from '@/features/privacy/privacy-card-layouts'
import { useTranslate } from '@/lib/i18n/use-translate'
import { DeleteAccountCard } from './delete-account'
import { DownloadDataCard } from './download-data'

export function PrivacyScreen(): React.JSX.Element {
  return (
    <CurrentUserBoundary skeleton={<PrivacySkeleton />}>
      {(user) => (
        <div className="flex flex-col gap-3">
          <DownloadDataCard layout={PrivacyCardLayouts.PAGE} />
          <DeleteAccountCard layout={PrivacyCardLayouts.PAGE} userId={user.id} />
        </div>
      )}
    </CurrentUserBoundary>
  )
}

function PrivacySkeleton(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">{t('profile.loading')}</span>
      <Skeleton className="h-52 rounded-card" />
      <Skeleton className="h-44 rounded-card" />
    </div>
  )
}
