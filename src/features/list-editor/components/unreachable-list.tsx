'use client'

import Link from 'next/link'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

interface UnreachableListProps {
  titleId: MessageId
  descriptionId: MessageId
}

export function UnreachableList({
  titleId,
  descriptionId,
}: UnreachableListProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <EmptyState
      paper={OccasionPapers.SKY}
      title={t(titleId)}
      description={t(descriptionId)}
      action={
        <Button asChild size="sm" className="mt-1">
          <Link href={AppPaths.LISTS}>{t('lists.editor.back_to_lists')}</Link>
        </Button>
      }
    />
  )
}
