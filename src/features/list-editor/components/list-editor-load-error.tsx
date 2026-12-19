'use client'

import { ErrorCode } from '@keimelion/sdk/enums'
import { ErrorState } from '@/components/shared/error-state'
import { UnreachableList } from '@/features/list-editor/components/unreachable-list'
import { hasErrorCode, isConnectionError } from '@/lib/api-errors'
import { useTranslate } from '@/lib/i18n/use-translate'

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
      error={error}
      isRetrying={isRetrying}
      onRetry={onRetry}
    />
  )
}
