'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

export function InvitationsEmpty(): React.JSX.Element {
  const t = useTranslate()
  return (
    <EmptyState
      paper={OccasionPapers.LILAC}
      title={t('collaboration.invitations.empty_title')}
      description={t('collaboration.invitations.empty_description')}
      action={null}
    />
  )
}
