'use client'

import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { ListEditorLoadError } from '@/features/list-editor/components/list-editor-load-error'
import { ListEditorSkeleton } from '@/features/list-editor/components/list-editor-skeleton'
import { UnreachableList } from '@/features/list-editor/components/unreachable-list'
import { useAddGiftParam } from '@/features/list-editor/hooks/use-add-gift-param'
import { useList } from '@/features/list-editor/hooks/use-list'
import { getEditorRole } from '@/features/list-editor/list-editor'
import { useCreatedListId } from '@/features/lists/hooks/use-created-list-id'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import { useTranslate } from '@/lib/i18n/use-translate'
import { ListEditorScreen } from './list-editor-screen'

interface ListEditorProps {
  listId: string
}

export function ListEditor({ listId }: ListEditorProps): React.JSX.Element {
  const t = useTranslate()
  const listQuery = useList(listId)
  const userQuery = useCurrentUser()
  const occasionTypesQuery = useOccasionTypes()
  const createdListId = useCreatedListId()
  const initialAddGiftIntent = useAddGiftParam()
  const list = listQuery.data
  const user = userQuery.data
  if (list === undefined || user === undefined) {
    if (listQuery.isError || userQuery.isError) {
      return (
        <ListEditorLoadError
          error={listQuery.error ?? userQuery.error}
          isRetrying={listQuery.isFetching || userQuery.isFetching}
          onRetry={() => {
            void listQuery.refetch()
            void userQuery.refetch()
          }}
        />
      )
    }
    return <ListEditorSkeleton loadingLabel={t('lists.editor.loading')} />
  }
  if (occasionTypesQuery.isPending) {
    return <ListEditorSkeleton loadingLabel={t('lists.editor.loading')} />
  }
  const role = getEditorRole(list, user.id)
  if (role === null) {
    return (
      <UnreachableList
        titleId="lists.editor.forbidden_title"
        descriptionId="lists.editor.forbidden_description"
      />
    )
  }
  return (
    <ListEditorScreen
      list={list}
      currentUserId={user.id}
      role={role}
      occasion={occasionTypesQuery.data?.find(({ id }) => id === list.occasionTypeId) ?? null}
      isJustCreated={createdListId === listId}
      initialAddGiftIntent={initialAddGiftIntent}
    />
  )
}
