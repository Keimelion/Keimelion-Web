'use client'

import { EditIcon, EyeIcon } from '@/components/icons'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import { EditorModes } from '@/features/list-editor/list-editor'
import { useTranslate } from '@/lib/i18n/use-translate'

export function ModeSwitch(): React.JSX.Element {
  const t = useTranslate()
  return (
    <TabsList aria-label={t('lists.editor.mode_label')}>
      <TabsTrigger value={EditorModes.EDIT}>
        <EditIcon />
        {t('lists.editor.mode_edit')}
      </TabsTrigger>
      <TabsTrigger value={EditorModes.GUEST_VIEW}>
        <EyeIcon />
        {t('lists.editor.mode_guest_view')}
      </TabsTrigger>
    </TabsList>
  )
}
