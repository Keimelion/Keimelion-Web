'use client'

import { useRouter } from 'next/navigation'
import { EditorRoles } from '@/features/list-editor/list-editor'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { ListForm } from '@/features/lists/components/list-form'
import { ListFormModes } from '@/features/lists/list-form'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifySuccess } from '@/lib/notify'

interface EditListDialogProps {
  list: EditorList
  role: EditorRole
  onClose: () => void
}

export function EditListDialog({ list, role, onClose }: EditListDialogProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  return (
    <ListForm
      mode={{
        type: ListFormModes.EDIT,
        list,
        isOwner: role === EditorRoles.OWNER,
        onSaved: () => {
          onClose()
          notifySuccess({ title: t('lists.form.saved') })
        },
        onDeleted: () => {
          notifySuccess({ title: t('lists.form.deleted', { title: list.title }) })
          router.push(AppPaths.LISTS)
        },
      }}
      onClose={onClose}
    />
  )
}
