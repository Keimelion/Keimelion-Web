'use client'

import { useId } from 'react'
import { Card } from '@/components/ui/card'
import { ListCollaboration } from '@/features/collaboration/components/list-collaboration'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { VisibilityTag } from '@/features/share/components/visibility-tag'
import { isListPublic } from '@/features/share/share'
import { ShareLinkCard } from '@/features/share/components/share-link-card'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface SharePanelSlotProps {
  list: EditorList
  role: EditorRole
  currentUserId: string
  paper: OccasionPaper
  onOpenQrCode: () => void
}

export function SharePanelSlot({
  list,
  role,
  currentUserId,
  paper,
  onOpenQrCode,
}: SharePanelSlotProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  return (
    <aside aria-labelledby={titleId} className="hidden h-full lg:block">
      <Card className="sticky top-6 flex flex-col gap-4 rounded-[28px] p-[22px] shadow-float">
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="text-2xl leading-7">
            {t('lists.editor.share_title')}
          </h2>
          {isListPublic(list.visibility) ? <VisibilityTag visibility={list.visibility} /> : null}
        </div>
        <ShareLinkCard
          list={list}
          role={role}
          hasNativeShare={false}
          isInPanel
          onOpenQrCode={onOpenQrCode}
        />
        <ListCollaboration list={list} role={role} currentUserId={currentUserId} paper={paper} />
      </Card>
    </aside>
  )
}
