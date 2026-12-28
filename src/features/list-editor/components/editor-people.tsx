'use client'

import { AvatarStack } from '@/components/shared/avatar-stack'
import { countEditors } from '@/features/collaboration/list-members'
import type { EditorList } from '@/features/list-editor/list-editor'
import { getListPeople } from '@/features/lists/my-lists'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

const MAX_VISIBLE_PEOPLE = 4

interface EditorPeopleProps {
  list: EditorList
  paper: OccasionPaper
  itemCount: number | null
}

export function EditorPeople({ list, paper, itemCount }: EditorPeopleProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 items-center gap-2.5 min-[761px]:mt-1.5">
      <AvatarStack
        people={getListPeople(list, paper)}
        maxVisible={MAX_VISIBLE_PEOPLE}
        label={t('lists.editor.people')}
      />
      {itemCount === null ? null : (
        <p className="min-w-0 text-[15px] font-semibold">
          {itemCount === 0
            ? t('lists.editor.summary_empty')
            : t('lists.editor.summary', { editors: countEditors(list), items: itemCount })}
        </p>
      )}
    </div>
  )
}
