'use client'

import { useId } from 'react'
import { Card } from '@/components/ui/card'
import { ListMembers } from '@/features/list-editor/components/list-members'
import type { EditorList } from '@/features/list-editor/list-editor'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface SharePanelSlotProps {
  list: EditorList
  currentUserId: string
  paper: OccasionPaper
}

export function SharePanelSlot({
  list,
  currentUserId,
  paper,
}: SharePanelSlotProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  return (
    <aside aria-labelledby={titleId} className="hidden lg:block">
      <Card className="sticky top-6 flex flex-col gap-3.5 p-[22px]">
        <h2 id={titleId} className="text-[22px] leading-7">
          {t('lists.editor.share_title')}
        </h2>
        <ListMembers list={list} currentUserId={currentUserId} paper={paper} />
      </Card>
    </aside>
  )
}
