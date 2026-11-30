'use client'

import { ErrorCode } from '@keimelion/sdk/enums'
import Link from 'next/link'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { AppPaths } from '@/lib/app-paths'
import { hasErrorCode, isConnectionError } from '@/lib/api-errors'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

interface ListEditorLoadErrorProps {
  error: Error | null
  isRetrying: boolean
  onRetry: () => void
}

export function ListEditorLoadError({
  error,
  isRetrying,
  onRetry,
}: ListEditorLoadErrorProps): React.JSX.Element {
  const t = useTranslate()
  if (hasErrorCode(error, ErrorCode.NOT_FOUND)) {
    return (
      <UnreachableList
        titleId="lists.editor.not_found_title"
        descriptionId="lists.editor.not_found_description"
      />
    )
  }
  if (hasErrorCode(error, ErrorCode.FORBIDDEN)) {
    return (
      <UnreachableList
        titleId="lists.editor.forbidden_title"
        descriptionId="lists.editor.forbidden_description"
      />
    )
  }
  return (
    <ErrorState
      title={t('lists.editor.error_title')}
      description={t(
        isConnectionError(error) ? 'lists.editor.error_connection' : 'lists.editor.error_server',
      )}
      isRetrying={isRetrying}
      onRetry={onRetry}
    />
  )
}

interface UnreachableListProps {
  titleId: MessageId
  descriptionId: MessageId
}

function UnreachableList({ titleId, descriptionId }: UnreachableListProps): React.JSX.Element {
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
